import { LoadStyle } from "../../util/load-style.js";
await LoadStyle.load("src/common/app-error/app-error.css");

export class AppError {
  #appErrorElement = null;

  static #instance = null;

  static async createInstance(mainElement) {
    if (AppError.#instance) {
      AppError.#instance.destroy();
      AppError.#instance = null;
    }
    const appError = new AppError();
    appError.init(mainElement);
    AppError.#instance = appError;
  }

  static destroy() {
    AppError.#instance.destroy();
    AppError.#instance = null;
  }

  init(mainElement) {
    this.#appErrorElement = document.createElement("div");
    this.#appErrorElement.className = "app-error";
    this.#appErrorElement.innerHTML = `<div class="app-error__details">
      <div class="app-error__icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
        <div class="app-error__message">
          An error occurred. Please try again later.
        </div>
      </div>`;
    mainElement.appendChild(this.#appErrorElement);
  }

  destroy() {
    this.#appErrorElement.remove();
    this.#appErrorElement = null;
  }
}
