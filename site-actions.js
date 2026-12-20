// Registers ApexRide's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Every action wraps a method of the products page object (App.page in
// src/pages/products/products-logic.js), which the page's own buttons and forms also
// call, so the assistant and the page follow one set of rules. The cart rules live in
// src/pages/products/cart.js and the filter rules in src/pages/products/catalog.js.
// Import the page script by the same URL the products page loads it from.
import { App } from "./src/pages/products/products-logic.js";
import { CATEGORIES, CAR_TYPES, SORT_OPTIONS } from "./src/pages/products/catalog.js";
import { MAX_QTY } from "./src/pages/products/cart.js";

/**
 * Describes the products page's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.getStoreStateAction());
    actions.register(SiteActions.searchProductsAction());
    actions.register(SiteActions.showProductsAction());
    actions.register(SiteActions.addToCartAction());
    actions.register(SiteActions.setCartQuantitiesAction());
    actions.register(SiteActions.placeDemoOrderAction());
  }

  /**
   * The five filters of the page's filter bar, shared by the search read and the show write.
   *
   * :return: The schema properties.
   */
  static filterProperties() {
    return {
      searchTerm: {
        type: "string",
        maxLength: 80,
        description: "Words to find in a product's name or description. Leave out for any.",
      },
      category: {
        type: "string",
        enum: ["All", ...CATEGORIES],
        description: "A category, or All (the default).",
      },
      maxPrice: {
        type: "number",
        minimum: 0,
        maximum: 100000,
        description: "Highest price in dollars. Leave out for no limit.",
      },
      carType: {
        type: "string",
        enum: ["All", ...CAR_TYPES],
        description: "Body type the part must fit, or All (the default).",
      },
      sortBy: {
        type: "string",
        enum: SORT_OPTIONS,
        description: "default (catalog order), priceLowHigh, priceHighLow or nameAZ.",
      },
    };
  }

  /**
   * Describe the read action that returns the catalog, the page's facts and the cart.
   *
   * :return: The action definition.
   */
  static getStoreStateAction() {
    return {
      name: "get_store_state",
      description: "Read the products page: the whole catalog (id, name, category, price, description, fits, needsFitting, fittingHours, inStock), the demo notice, the filters and the products shown on the page, the cart with its version, and the latest demo order. Changes nothing. Call it before answering about products, the cart or an order, and again in each turn that needs it: the visitor can also use the page. Prices, fitting and stock values are sample data.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getStoreState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static getStoreState() {
    return App.page.getState();
  }

  /**
   * Describe the read that answers which products match some filters.
   *
   * :return: The action definition.
   */
  static searchProductsAction() {
    return {
      name: "search_products",
      description: "Find products with the same rules as the page's filter bar, without changing the page. Returns the matching products with all their fields. Use it to answer questions such as which parts fit an SUV under a price; it does not filter on stock, so read inStock in the results.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: SiteActions.filterProperties(),
      },
      execute: SiteActions.searchProducts,
    };
  }

  /**
   * Search through the page's own filter rules.
   *
   * :param args: The validated filters.
   * :return: The matching products.
   */
  static searchProducts(args) {
    return App.page.searchProducts(args);
  }

  /**
   * Describe the write that sets the page's filter bar.
   *
   * :return: The action definition.
   */
  static showProductsAction() {
    return {
      name: "show_products",
      description: "Call it only when the visitor asks to see products on the page. Sets all five filters of the page's filter bar and shows the result; a filter left out goes back to any. To answer a question, use website_search_products instead, which leaves the page alone.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: SiteActions.filterProperties(),
      },
      execute: SiteActions.showProducts,
    };
  }

  /**
   * Set the filters through the page's own filter code.
   *
   * :param args: The validated filters.
   * :return: The filters and products now on the page.
   */
  static showProducts(args) {
    return App.page.showProducts(args);
  }

  /**
   * Describe the write that adds one product to the cart.
   *
   * :return: The action definition.
   */
  static addToCartAction() {
    return {
      name: "add_to_cart",
      description: `Call it only when the visitor asks, with a product id from website_get_store_state or website_search_products. Adds a quantity of one product to the cart on the page, keeping the rest. At most ${MAX_QTY} of a product. Returns the cart with its new version, or ok false with a reason (for example out of stock). Does not place an order.`,
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: {
            type: "string",
            enum: App.page.catalogIds(),
            description: "Product id, such as PRD-101.",
          },
          qty: {
            type: "integer",
            minimum: 1,
            maximum: MAX_QTY,
            description: "How many to add. Default 1.",
          },
        },
      },
      execute: SiteActions.addToCart,
    };
  }

  /**
   * Add through the site's own cart method.
   *
   * :param args: The validated id and quantity.
   * :return: The cart, or {ok: false, reason}.
   */
  static addToCart(args) {
    return App.page.addToCart(args.id, args.qty === undefined ? 1 : args.qty);
  }

  /**
   * Describe the write that sets exact cart quantities.
   *
   * :return: The action definition.
   */
  static setCartQuantitiesAction() {
    return {
      name: "set_cart_quantities",
      description: `Call it only when the visitor asks to change or remove cart lines. Sets the exact quantity of each listed product; 0 removes it. Checks every line first and changes none if one is refused. Setting a line again also accepts a changed price. Returns the cart with its new version.`,
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["lines"],
        properties: {
          lines: {
            type: "array",
            minItems: 1,
            maxItems: 40,
            description: "One entry per product to change.",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "qty"],
              properties: {
                id: {
                  type: "string",
                  enum: App.page.catalogIds(),
                  description: "Product id from the cart or the catalog.",
                },
                qty: {
                  type: "integer",
                  minimum: 0,
                  maximum: MAX_QTY,
                  description: "New quantity; 0 removes the line.",
                },
              },
            },
          },
        },
      },
      execute: SiteActions.setCartQuantities,
    };
  }

  /**
   * Set quantities through the site's own cart method.
   *
   * :param args: The validated lines.
   * :return: The cart, or {ok: false, reason}.
   */
  static setCartQuantities(args) {
    return App.page.setCartQuantities(args.lines);
  }

  /**
   * Describe the irreversible demo order that the visitor must confirm.
   *
   * :return: The action definition.
   */
  static placeDemoOrderAction() {
    return {
      name: "place_demo_order",
      description: "Place a demo order for the whole cart: no payment is taken and nothing is sent, and the cart is emptied. First ask for the visitor's name. In the turn you call it, first call website_get_store_state and wait for its result: this needs its cart.version, and results from earlier turns are not kept. If you change the cart in that turn, pass the version from that change. The browser asks the visitor to confirm. The site refuses a stale expectedVersion and a cart line that is out of stock, deleted or changed in price. Returns the demo order.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["name", "expectedVersion"],
        properties: {
          name: {
            type: "string",
            minLength: 1,
            maxLength: 100,
            description: "The name the visitor gave for the order.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "The latest cart.version in this turn: from website_get_store_state, or from a cart change made after that read.",
          },
        },
      },
      execute: SiteActions.placeDemoOrder,
    };
  }

  /**
   * Order through the same method the page's own order form uses.
   *
   * :param args: The validated, visitor-confirmed name and version.
   * :return: The demo order, or {ok: false, reason} when the site refuses it.
   */
  static placeDemoOrder(args) {
    return App.page.placeDemoOrder({name: args.name, expectedVersion: args.expectedVersion});
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
