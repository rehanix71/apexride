// Mounts the "Ask ApexRide" assistant on the products page
// (src/pages/products/products.html), which loads it with:
//   <script type="module" src="../../../site.js"></script>
// It sits at the site root, next to agent-manifest.json, so the runtime finds the
// manifest, the network and site-actions.js in this folder.
// The page object comes from the same URL the products page loads it from, so the
// dialog reads the same cart the page shows.
import { App } from "./src/pages/products/products-logic.js";

/**
 * Boots the browser runtime in the page's assistant section.
 *
 * It points the runtime at this folder, so the manifest, network and actions load from
 * the same place as the page. Before each irreversible action, it shows its own
 * confirmation dialog, written for the visitor.
 */
export class AssistantMount {
  /**
   * The first chat message once the visitor has a key: what the assistant can do here.
   */
  static GREETING = "Hi! I can find parts that fit your hatchback, sedan or SUV, tell you if a part needs fitting and how long it takes, fill your cart, and place a demo order for you (no payment is taken).";

  /**
   * The model used when a visitor picks Google AI Studio. The runtime's default,
   * models/gemini-3.8-flash, is often busy (503, or a 90 s timeout).
   */
  static GOOGLE_PROVIDER = "Google AI Studio";
  static GOOGLE_MODEL = "models/gemini-flash-lite-latest";

  /**
   * The confirmation dialog's words for each irreversible action. Name each button after
   * what it does, so that "Cancel" never has two meanings. With no irreversible action,
   * leave this empty.
   */
  static DIALOGS = {
    "place_demo_order": {
      title: "Place this demo order?",
      sentence: "We will place a demo order for the items below and empty your cart. No payment is taken and no order is sent anywhere.",
      confirm: "Place demo order",
      decline: "Keep shopping",
    },
  };

  // Attributes that tell browsers and password managers (LastPass, 1Password,
  // Bitwarden, Dashlane) this field is not a login, so they do not offer the visitor's
  // saved site password. Only Sign In and Sign Up should get that offer.
  static NOT_A_LOGIN = {
    "data-lpignore": "true",
    "data-1p-ignore": "",
    "data-bwignore": "",
    "data-form-type": "other",
  };

  // The runtime (runtime/ui.js) creates these fields once when it mounts. Each maps to
  // its autocomplete value; the runtime folder is never edited, so they are set here.
  static FIELD_AUTOCOMPLETE = {
    "ns-input": "off",
    "ns-key": "new-password",
    "ns-profile-name": "off",
    "ns-model": "off",
    "ns-router": "off",
  };

  /**
   * Stop browsers and password managers from offering the visitor's saved login in the
   * chat box and the AI model settings.
   *
   * :param root: The element the runtime mounted in, such as #agent-app.
   * :return: The ids of the fields it changed.
   */
  static protectFields(root) {
    const changed = [];
    for (const [id, autocomplete] of Object.entries(AssistantMount.FIELD_AUTOCOMPLETE)) {
      const field = root.querySelector(`#${id}`);
      if (!field) {
        continue;
      }
      field.setAttribute("autocomplete", autocomplete);
      for (const [name, value] of Object.entries(AssistantMount.NOT_A_LOGIN)) {
        field.setAttribute(name, value);
      }
      changed.push(id);
    }
    return changed;
  }

  // Input types that can offer saved logins or autofill. Checkboxes, radios and buttons
  // cannot, so they keep the runtime's attributes.
  static TEXT_INPUT_TYPES = new Set(["", "text", "search", "email", "tel", "url", "number", "date", "time"]);

  /**
   * Mark a field the assistant drew, and every field inside it, as not a login. A field
   * that is already marked (such as the API key, with "new-password") is left as it is.
   *
   * :param node: An element the runtime added, such as a chat form.
   * :return: The fields it changed.
   */
  static protectAddedFields(node) {
    if (!node || node.nodeType !== 1) {
      return [];
    }
    const found = [node, ...node.querySelectorAll("input"), ...node.querySelectorAll("textarea"), ...node.querySelectorAll("select")];
    const fields = found.filter((field) => {
      if (!["INPUT", "TEXTAREA", "SELECT"].includes(field.tagName) || field.getAttribute("data-form-type") !== null) {
        return false;
      }
      return field.tagName !== "INPUT" || AssistantMount.TEXT_INPUT_TYPES.has((field.getAttribute("type") || "").toLowerCase());
    });
    for (const field of fields) {
      field.setAttribute("autocomplete", "off");
      for (const [name, value] of Object.entries(AssistantMount.NOT_A_LOGIN)) {
        field.setAttribute(name, value);
      }
    }
    return fields;
  }

  /**
   * Keep marking the fields the assistant draws later, such as a name field in a chat form.
   *
   * :param root: The element the runtime mounted in.
   * :return: The MutationObserver.
   */
  static watchNewFields(root) {
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach(AssistantMount.protectAddedFields);
      }
    });
    observer.observe(root, {childList: true, subtree: true});
    return observer;
  }

  /**
   * Tell whether a settings hint only repeats the setup help that the first chat bubble
   * already shows. Errors (a wrong key, a rate limit) have other words, so they stay.
   *
   * :param hintText: The text of the hint under AI model settings.
   * :param bubbleText: The text of the first chat bubble.
   * :return: True when the hint is not empty and the bubble already says it.
   */
  static isSetupRepeat(hintText, bubbleText) {
    const hint = String(hintText || "").trim();
    return hint.length > 0 && String(bubbleText || "").includes(hint);
  }

  /**
   * Keep the setup help in one place, the first chat bubble: hide the hint under AI model
   * settings while it says the same thing, and show it again when it says anything else.
   *
   * :param root: The assistant's root element, #agent-app.
   * :return: The observer, or null when the runtime drew no hint or no bubble.
   */
  static hideSetupRepeat(root) {
    const hint = root.querySelector("#ns-profile-hint");
    const bubble = root.querySelector("#ns-msgs .ns-msg.bot");
    if (!hint || !bubble) {
      return null;
    }
    const update = () => {
      const repeat = AssistantMount.isSetupRepeat(hint.textContent, bubble.textContent);
      if (hint.hidden !== repeat) {
        hint.hidden = repeat;
      }
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(hint, {childList: true, characterData: true, subtree: true});
    return observer;
  }

  /**
   * Give the Google AI Studio provider GOOGLE_MODEL. The runtime has no setting for a
   * provider's model, but it reads the model from its exported provider list when the
   * visitor picks the button or pastes an AI Studio key, so this must run before boot.
   * Other providers are left as they are.
   *
   * :param providers: The runtime's API_KEY_PROVIDERS list (runtime/ui.js).
   * :return: True when the Google AI Studio entry was found and set.
   */
  static useGoogleModel(providers) {
    const google = providers.find((provider) => provider.name === AssistantMount.GOOGLE_PROVIDER);
    if (!google) {
      console.warn(`No "${AssistantMount.GOOGLE_PROVIDER}" provider in the runtime; its model is unchanged.`);
      return false;
    }
    google.model = AssistantMount.GOOGLE_MODEL;
    return true;
  }

  /**
   * Boot the runtime and report the result in the status line.
   *
   * :return: The runtime engine, or null when boot failed.
   */
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      // Load the runtime here, so a missing or broken runtime is reported too.
      const { boot } = await import("./runtime/index.js");
      const { EnterKey } = await import("./runtime/enter-key.js");
      // Same module the runtime uses, so this changes the list its settings panel reads.
      const { API_KEY_PROVIDERS } = await import("./runtime/ui.js");
      AssistantMount.useGoogleModel(API_KEY_PROVIDERS);
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      // First, before anything else can fail: keep saved logins out of the chat fields,
      // now and in the chat forms the assistant draws later.
      const app = document.querySelector("#agent-app");
      AssistantMount.protectFields(app);
      AssistantMount.watchNewFields(app);
      ChatSizing.install(app, EnterKey);
      AssistantMount.hideSetupRepeat(app);
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = AssistantMount.needsKey(booted.engine);
      // The first chat bubble already explains how to add a key, so the status line
      // says nothing then. It still reports "connected" and load errors.
      status.textContent = needsKey ? "" : "Assistant connected to this page.";
      status.hidden = needsKey;
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      // The page must keep working without the assistant.
      status.textContent = "The assistant could not load. You can still use the page directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * Tell whether the chat needs the visitor's key before it can answer. This is the same
   * test as the runtime's "API key required" badge in runtime/ui.js.
   *
   * :param engine: The runtime's engine.
   * :return: True when the site uses a real model, does not pay for it, and has no key.
   */
  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  /**
   * Replace the runtime's general first chat message with GREETING. "New chat" keeps the
   * first message, so the greeting stays for the whole visit.
   */
  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  /**
   * Ask the visitor to confirm actions before they run. One of this page's actions listed
   * in DIALOGS gets this page's dialog. Anything else, such as a partner site's action,
   * gets the runtime's own dialog.
   *
   * :param items: The actions waiting for confirmation, each with action, origin, effect
   *   and arguments.
   * :return: True when the visitor confirms.
   * :raises Error: The site's reason, when its own check refuses the action, or when a
   *   chat form bundles one of this page's DIALOGS actions with other actions.
   */
  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    // This page's dialog shows one action with its details and runs the site's own check.
    // A chat form that bundles such an action with others would skip both, so nothing
    // runs.
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`);
        }
      }
    }
    // A partner's action can have the same name as one of this page's. It gets the
    // runtime's dialog, which names the partner's origin, and this page's check never runs.
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        // A dialog would offer a button that cannot work. The runtime runs nothing
        // and gives the agent this reason as an "Error from tool" message.
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  /**
   * Ask the visitor, with the runtime's consent card, whether to contact a partner site.
   * Focus the card while it waits, then put focus back in the chat.
   *
   * :param info: What the card shows, such as the partner's label and host and the request.
   * :return: The card's answer, unchanged: "allow", "always" or "decline". The runtime
   *   allows the call when this returns nothing.
   */
  static async consent(info) {
    // defaultConsent() adds the card at once. The card has no role, and the stylesheet
    // hides the status line while it waits, so name the card and focus its title.
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    // Answering the card removes its buttons, so focus may fall to the page body.
    AssistantMount.keepFocusInChat();
    return decision;
  }

  /**
   * Name the newest consent card after its title, for screen readers. Move focus to that
   * title when focus is in the chat or on the page body, not from the page's own form.
   */
  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    // A visitor typing in the page's own form keeps focus, and their keystrokes.
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    // tabIndex -1 lets the title take focus. Enter cannot activate a title, so a stray
    // Enter answers nothing.
    title.tabIndex = -1;
    title.focus();
  }

  /**
   * Work out what the dialog says for one action: its words from DIALOGS, the readable
   * details and the exact call. This is plain data, so tests can check it.
   *
   * :param item: An action waiting for confirmation, with action, origin, effect and
   *   arguments.
   * :return: The title, sentence, button labels, details, exact call text and the
   *   site's refusal, if any.
   */
  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      // The dialog then opens the exact call, and the visitor decides.
      console.error("Could not add details to the confirmation dialog", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details: details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  /**
   * Give the readable details of one irreversible action, such as items, total, name,
   * email and what undoing it would cost, from the page's own read-only operations, so
   * no rule is copied here. When the operation's own check refuses the call, return
   * {refusal: reason}, and review() opens no dialog.
   *
   * :param action: The action name.
   * :param args: The action's arguments.
   * :return: Details by label, {refusal: reason}, or {} when the action has none.
   */
  static reviewDetails(action, args) {
    if (action === "place_demo_order") {
      // The same read-only check the page's placeDemoOrder() runs first.
      const check = App.page.checkDemoOrder(args);
      if (!check.ok) {
        return {refusal: check.reason};
      }
      return {
        "Items": check.cart.lines.map(AssistantMount.lineText).join("\n"),
        "Quantity": `${check.cart.itemCount} ${check.cart.itemCount === 1 ? "item" : "items"}`,
        "Total": check.cart.total,
        "Name": check.name,
        "Payment": "None. This is a demo order.",
      };
    }
    return {};
  }

  /**
   * One cart line as the dialog shows it.
   *
   * :param line: A cart line from the page, with name, qty, price and lineTotal.
   * :return: Such as "2 × Racing Brake Pads ($150 each) = $300".
   */
  static lineText(line) {
    return `${line.qty} × ${line.name} (${line.price} each) = ${line.lineTotal}`;
  }

  /**
   * Open the confirmation dialog: a question, a plain sentence, the readable details,
   * the exact call under "Technical details", and two buttons.
   *
   * :param content: What the dialog says, from dialogContent().
   * :param resolve: Receives true when the visitor confirms, and false otherwise.
   */
  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    // Start on the heading, which Enter cannot activate, so a stray Enter confirms nothing.
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      // Without readable details, open the exact call, so the visitor still sees it.
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));
    // Escape also closes the dialog, without "confirm".
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  /**
   * Remove the closed dialog and report the visitor's choice.
   *
   * :param dialog: The dialog that just closed.
   * :param resolve: Receives true when the visitor pressed the confirm button.
   */
  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  /**
   * Put focus back in the chat input when a dialog or the consent card left it on the
   * page body. A chat form disables its controls when it is sent, so focus can fall to
   * the body, and the next Tab would start at the top of the page.
   */
  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

/**
 * Makes the chat fit its content. The message list grows with the messages up to 60vh
 * (assistant.css) and keeps the newest one in view. The request box grows to five lines.
 *
 * The runtime draws a one-line <input>, which cannot wrap. This puts a <textarea> in its
 * place and points the input's value at it, so the runtime's own send, steer and clear
 * code reads and empties the textarea. runtime/ is never edited.
 */
export class ChatSizing {
  // Most lines the request box shows before it scrolls.
  static MAX_LINES = 5;
  // Pixels from the bottom that still count as reading the newest message.
  static NEAR_BOTTOM = 48;

  /**
   * Install the growing request box and the scroll to the newest message.
   *
   * :param root: The element the runtime mounted in.
   * :param EnterKey: runtime/enter-key.js's EnterKey, which tells whether Enter sends.
   */
  static install(root, EnterKey) {
    ChatSizing.growingInput(root, EnterKey);
    ChatSizing.followNewest(root.querySelector("#ns-msgs"));
  }

  /**
   * Work out the request box's height.
   *
   * :param contentHeight: The text's scrollHeight (text plus padding).
   * :param lineHeight: One line, in pixels.
   * :param padding: Top plus bottom padding, in pixels.
   * :param border: Top plus bottom border, in pixels.
   * :return: {height, scrolls}: the border-box height, and whether the text scrolls.
   */
  static boxHeight(contentHeight, lineHeight, padding, border) {
    const most = lineHeight * ChatSizing.MAX_LINES + padding;
    return {
      height: Math.min(Math.max(contentHeight, lineHeight + padding), most) + border,
      scrolls: contentHeight > most,
    };
  }

  /**
   * Size the request box to its text, up to MAX_LINES.
   *
   * :param box: The textarea.
   */
  static fit(box) {
    const style = getComputedStyle(box);
    const px = (name) => parseFloat(style[name]) || 0;
    box.style.height = "auto";
    const size = ChatSizing.boxHeight(
      box.scrollHeight,
      px("lineHeight") || 20,
      px("paddingTop") + px("paddingBottom"),
      px("borderTopWidth") + px("borderBottomWidth"),
    );
    box.style.height = `${size.height}px`;
    box.style.overflowY = size.scrolls ? "auto" : "hidden";
  }

  /**
   * Put a growing textarea in place of the runtime's one-line request input.
   *
   * :param root: The element the runtime mounted in.
   * :param EnterKey: Tells whether a keydown sends the message.
   * :return: The textarea, or null when the runtime drew no request input.
   */
  static growingInput(root, EnterKey) {
    const input = root.querySelector("#ns-input");
    const sendButton = root.querySelector("#ns-send");
    if (!input || !sendButton) {
      return null;
    }
    const box = document.createElement("textarea");
    box.id = "assistant-input";
    // ns-input keeps the runtime's "agents are working" ring on the box.
    box.className = "ns-input assistant-input";
    box.rows = 1;
    box.placeholder = input.placeholder;
    box.setAttribute("aria-label", "Your request to the assistant");
    box.setAttribute("autocomplete", "off");
    for (const [name, value] of Object.entries(AssistantMount.NOT_A_LOGIN)) {
      box.setAttribute(name, value);
    }
    input.before(box);
    // Hidden but still focusable, so a focus() on it moves to the textarea.
    input.classList.add("assistant-hidden-input");
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    input.addEventListener("focus", () => box.focus());
    // The runtime reads input.value to send and sets it to "" after: use the textarea.
    Object.defineProperty(input, "value", {
      configurable: true,
      get: () => box.value,
      set: (text) => {
        box.value = text;
        ChatSizing.fit(box);
      },
    });
    // The runtime changes the placeholder while agents work, and disables the input.
    new MutationObserver(() => {
      box.placeholder = input.placeholder;
      box.disabled = input.disabled;
    }).observe(input, {attributes: true, attributeFilter: ["placeholder", "disabled"]});
    box.addEventListener("input", () => ChatSizing.fit(box));
    box.addEventListener("keydown", (event) => {
      // Shift+Enter starts a new line. Enter sends, unless an input method is composing.
      if (event.shiftKey || !EnterKey.sendsMessage(event)) {
        return;
      }
      event.preventDefault();
      sendButton.click();
    });
    // New chat starts empty, with a one-line box.
    root.querySelector("#ns-newchat")?.addEventListener("click", () => {
      box.value = "";
      ChatSizing.fit(box);
    });
    ChatSizing.fit(box);
    return box;
  }

  /**
   * Scroll to the newest message as messages arrive, while the visitor is at the bottom.
   * A visitor who scrolled up to read stays where they are, until they send a message.
   *
   * :param list: The message list, #ns-msgs.
   */
  static followNewest(list) {
    if (!list) {
      return;
    }
    let atBottom = true;
    list.addEventListener("scroll", () => {
      atBottom = list.scrollHeight - list.scrollTop - list.clientHeight <= ChatSizing.NEAR_BOTTOM;
    }, {passive: true});
    new MutationObserver((records) => {
      const sent = records.some((record) => [...record.addedNodes].some((node) => node.classList?.contains("user")));
      if (atBottom || sent) {
        list.scrollTop = list.scrollHeight;
        atBottom = true;
      }
    }).observe(list, {childList: true, subtree: true, characterData: true});
  }
}

// Boot only in a browser. Node tests import this file to check the dialog's words.
if (typeof window !== "undefined") {
  await AssistantMount.start();
}
