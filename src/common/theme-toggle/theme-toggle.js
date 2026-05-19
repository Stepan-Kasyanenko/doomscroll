import { LoadStyle } from "../../util/load-style.js";
import { Theme } from "../../util/theme.js";

await LoadStyle.load("src/common/theme-toggle/theme-toggle.css");

const ICON_SUN = `<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="4"/>
  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
</svg>`;

const ICON_MOON = `<svg class="theme-toggle__icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
</svg>`;

export class ThemeToggle {
  #button = null;

  static create(parentElement = document.body) {
    const toggle = new ThemeToggle();
    toggle.#mount(parentElement);
    return toggle;
  }

  #mount(parentElement) {
    this.#button = document.createElement("button");
    this.#button.type = "button";
    this.#button.className = "theme-toggle";
    this.#button.addEventListener("click", () => this.#onClick());
    parentElement.appendChild(this.#button);
    this.#syncUi();
  }

  #onClick() {
    Theme.toggle();
    this.#syncUi();
  }

  #syncUi() {
    const isDark = Theme.isDark();
    this.#button.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  }
}
