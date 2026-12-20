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

// Most products one search or show result lists, to keep each model call small.
const MAX_RESULTS = 8;
// The fields a search result gives for each product, in the order of each row.
const RESULT_COLUMNS = ["id", "name", "price", "fits", "fittingHours", "inStock"];
// A product id, such as PRD-101. The site refuses an id it does not sell.
const PRODUCT_ID = {type: "string", minLength: 7, maxLength: 7, description: "Such as PRD-101."};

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
        description: "Name or description words.",
      },
      category: {
        type: "string",
        enum: ["All", ...CATEGORIES],
      },
      maxPrice: {
        type: "number",
        minimum: 0,
        description: "Dollars.",
      },
      carType: {
        type: "string",
        enum: ["All", ...CAR_TYPES],
      },
      sortBy: {
        type: "string",
        enum: SORT_OPTIONS,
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
      description: "Read the page (changes nothing): demo notice, page filters, count of products shown, cart with version, latest demo order. For products use website_search_products. Call it before answering about the cart or an order, in each turn that needs it: the visitor can also use the page.",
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
   * Return a fresh copy of the page state, without the catalog: products come from
   * search_products, a few at a time, so each model call stays small.
   *
   * :return: The page state as plain JSON data.
   */
  static getStoreState() {
    const {catalog, categories, carTypes, shownOnPage, ...state} = App.page.getState();
    return {...state, shownOnPageCount: shownOnPage.length};
  }

  /**
   * Keep the fields a model needs to answer, and at most MAX_RESULTS products, as a
   * table: the column names once, then one row per product, so no key repeats.
   *
   * :param products: Product views from the page.
   * :param withDescription: Whether to add a description column.
   * :return: {count, columns, products, more}.
   */
  static shortList(products, withDescription) {
    const columns = withDescription ? [...RESULT_COLUMNS, "description"] : RESULT_COLUMNS;
    const rows = products.slice(0, MAX_RESULTS).map((product) => columns.map((column) => {
      return column === "fits" ? product.fits.join("/") : product[column];
    }));
    return {count: products.length, columns: columns, products: rows, more: products.length > MAX_RESULTS};
  }

  /**
   * Describe the read that answers which products match some filters.
   *
   * :return: The action definition.
   */
  static searchProductsAction() {
    return {
      name: "search_products",
      description: `Find products by the page's filter rules (changes nothing); use it for every product question. Returns count and up to ${MAX_RESULTS} product rows of columns (fittingHours 0 = no fitting needed; inStock is not filtered). more true: narrow the filters.`,
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          ...SiteActions.filterProperties(),
          withDescription: {
            type: "boolean",
            description: "Also return descriptions.",
          },
        },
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
    const {withDescription, ...filters} = args;
    const found = App.page.searchProducts(filters);
    return {ok: found.ok, ...SiteActions.shortList(found.products, withDescription === true)};
  }

  /**
   * Describe the write that sets the page's filter bar.
   *
   * :return: The action definition.
   */
  static showProductsAction() {
    return {
      name: "show_products",
      description: "Call it only when the visitor asks to see products on the page. Sets all five page filters (left out = any) and shows the result. To answer a question, use website_search_products.",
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
   * :return: The filters, how many products the page shows, and the first few.
   */
  static showProducts(args) {
    const shown = App.page.showProducts(args);
    const kept = shown.shownOnPage.slice(0, MAX_RESULTS);
    return {ok: shown.ok, filtersOnPage: shown.filtersOnPage, count: shown.count, shownOnPage: kept, more: shown.count > kept.length};
  }

  /**
   * Describe the write that adds one product to the cart.
   *
   * :return: The action definition.
   */
  static addToCartAction() {
    return {
      name: "add_to_cart",
      description: `Call it only when the visitor asks. Adds qty of one product (id from website_search_products) to the cart, keeping the rest; at most ${MAX_QTY} of a product. Returns the cart with its new version, or ok false and a reason (such as out of stock). Does not order.`,
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: PRODUCT_ID,
          qty: {
            type: "integer",
            minimum: 1,
            maximum: MAX_QTY,
            description: "Default 1.",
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
      description: "Call it only when the visitor asks to change or remove cart lines. Sets each listed product's exact qty; 0 removes it. If one line is refused, none change. Setting a line again accepts a changed price. Returns the cart with its new version.",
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
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "qty"],
              properties: {
                id: PRODUCT_ID,
                qty: {
                  type: "integer",
                  minimum: 0,
                  maximum: MAX_QTY,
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
      description: "Demo order for the whole cart (no payment taken, no order sent anywhere); empties the cart. Ask the visitor's name first. In the turn you call it, first call website_get_store_state and wait: pass its cart.version (earlier turns' results are not kept), or the version from a cart change made after it. The browser asks the visitor to confirm. The site refuses a stale expectedVersion and a line out of stock, deleted or changed in price. Returns the order.",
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
            description: "The name the visitor gave.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest cart.version in this turn.",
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
