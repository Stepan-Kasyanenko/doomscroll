import { LoadStyle } from "../../util/load-style.js";
await LoadStyle.load("src/common/app-loading/app-loading.css");

const LOADING_ICON = `<svg class="app-loading__spinner" xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <circle cx="24" cy="24" r="20" stroke="currentColor" stroke-width="3" stroke-opacity="0.2"/>
  <path d="M24 4a20 20 0 0 1 17.32 10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`;

export class AppLoading {
  #appLoadingElement = null;

  static #instance = null;

  static async createInstance(mainElement) {
    if (AppLoading.#instance) {
      AppLoading.#instance.destroy();
      AppLoading.#instance = null;
    }
    const appLoading = new AppLoading();
    appLoading.init(mainElement);
    AppLoading.#instance = appLoading;
  }

  static destroy() {
    AppLoading.#instance.destroy();
    AppLoading.#instance = null;
  }

  init(mainElement) {
    this.#appLoadingElement = document.createElement("div");
    this.#appLoadingElement.className = "app-loading";
    this.#appLoadingElement.innerHTML = `<div class="app-loading__icon">${LOADING_ICON}</div>`;
    mainElement.appendChild(this.#appLoadingElement);
  }

  destroy() {
    this.#appLoadingElement.remove();
    this.#appLoadingElement = null;
  }
}
