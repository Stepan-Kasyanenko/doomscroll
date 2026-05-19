import { LoadStyle } from "../../util/load-style.js";
await LoadStyle.load("src/common/app-loading/app-loading.css");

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
    this.#appLoadingElement.innerHTML = `<div class="app-loading__icon">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
    </div>`;
    mainElement.appendChild(this.#appLoadingElement);
  }

  destroy() {
    this.#appLoadingElement.remove();
    this.#appLoadingElement = null;
  }
}
