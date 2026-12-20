// Adds element.classList to the skill's StubElement, because ApexRide's pages show and
// hide panels with Tailwind's "hidden" class (classList.add/remove/toggle) instead of
// the hidden attribute. The classes are kept in attributes.class, so
// document.snapshot() includes them and a test sees every class change.
// The stand-in does not know the classes written in the HTML: it starts each element
// with none, and records what page code adds and removes.
import { StubElement } from "./stub_element.mjs";

/**
 * A minimal DOMTokenList over one element's class attribute.
 */
class StubClassList {
  /**
   * :param element: The StubElement whose classes this list changes.
   */
  constructor(element) {
    this.element = element;
  }

  /**
   * :return: The element's classes, in order.
   */
  list() {
    return (this.element.attributes.class || "").split(/\s+/).filter(Boolean);
  }

  /**
   * :param names: The new class list.
   */
  write(names) {
    this.element.attributes.class = names.join(" ");
  }

  add(...names) {
    const now = this.list();
    for (const name of names) {
      if (!now.includes(name)) {
        now.push(name);
      }
    }
    this.write(now);
  }

  remove(...names) {
    this.write(this.list().filter((name) => !names.includes(name)));
  }

  contains(name) {
    return this.list().includes(name);
  }

  /**
   * :param name: The class.
   * :param force: Optional; true adds, false removes.
   * :return: Whether the class is present afterwards.
   */
  toggle(name, force) {
    const on = force === undefined ? !this.contains(name) : Boolean(force);
    if (on) {
      this.add(name);
    } else {
      this.remove(name);
    }
    return on;
  }
}

if (!Object.getOwnPropertyDescriptor(StubElement.prototype, "classList")) {
  Object.defineProperty(StubElement.prototype, "classList", {
    get() {
      return new StubClassList(this);
    },
  });
}
