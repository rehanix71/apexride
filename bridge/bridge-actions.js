// The actions ApexRide shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
//
// It imports only catalog.js, which reads and changes no page. It never imports
// products-logic.js (that module needs the products page) or cart.js (a cart belongs
// to one visitor on this site's own page).
import { PRODUCTS, CATEGORIES, CAR_TYPES } from "../src/pages/products/catalog.js";
// Parsing a page needs the runtime's Trusted Types policy where the site turns them on.
import { trustedHtml } from "../runtime/trusted-types.js";

/**
 * Shares ApexRide's catalog read with the sites that call its network.
 *
 * A partner's agent calls it from the partner's page. It runs here, in a hidden frame on
 * this site's origin, with this site's own data. It cannot see the page or what one
 * visitor did on it, such as a cart, filters or a demo order.
 */
class BridgeActions {
  /**
   * Every site on the web. The site owner confirmed at the checkpoint that the catalog
   * read returns only what the public products page shows. Writes never use it.
   */
  static EVERY_SITE = ["*"];

  /**
   * The products page, for the demo notice that only its HTML holds.
   */
  static PAGE = new URL("../src/pages/products/products.html", import.meta.url).href;

  /**
   * Register the shared read. ApexRide shares no write.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.getStoreStateAction());
  }

  /**
   * Describe the shared read of the catalog and the page's facts.
   *
   * :return: The action definition.
   */
  static getStoreStateAction() {
    return {
      // The page's own action has the same name and input, so the network's instructions
      // fit both.
      name: "get_store_state",
      description: "Read ApexRide's public catalog of car parts: id, name, category, price, description, fits (hatchback, sedan, SUV), needsFitting, fittingHours and inStock, plus the store's demo notice and the products page link. Changes nothing. There is no cart, filter or order here: those are only on ApexRide's own page. Prices, fitting and stock values are sample data. Call it before answering about products.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  /**
   * Read the catalog, and the demo notice that only the products page's HTML holds.
   *
   * :return: A promise of the catalog and the page's facts.
   */
  static async readState() {
    const page = await BridgeActions.readPage(BridgeActions.PAGE);
    const notice = page.querySelector("#demoNotice");
    return {
      ok: true,
      store: "ApexRide",
      pageFacts: {
        demoNotice: notice ? notice.textContent.replace(/\s+/g, " ").trim() : "",
        productsPage: BridgeActions.PAGE,
      },
      // The same fields and price format as the page's own get_store_state.
      catalog: PRODUCTS.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: `$${p.price}`,
        description: p.description,
        fits: [...p.fits],
        needsFitting: p.needsFitting,
        fittingHours: p.fittingHours,
        inStock: p.inStock,
      })),
      categories: [...CATEGORIES],
      carTypes: [...CAR_TYPES],
    };
  }

  /**
   * Fetch one of the site's pages and parse it, so its facts can be read as on the page.
   *
   * :param url: The page's address.
   * :return: A promise of the parsed document, with links resolved against the page.
   * :raises Error: When there is no DOMParser, or the page cannot be read.
   */
  static async readPage(url) {
    // Check first: Node has fetch but no DOMParser, so a test never sends a real request.
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site's page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site's page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    // A parsed page resolves links against this frame's address. A base element makes
    // them resolve against the page's own address, as they do on the page.
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
