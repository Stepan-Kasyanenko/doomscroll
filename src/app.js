import { Shorts } from "./features/shorts/component/shorts.js";
import { AppLoading } from "./common/app-loading/app-loading.js";

export class App {
  static async init() {
    const mainElement = document.querySelector("main");

    AppLoading.createInstance(document.body);
    try {
      await Shorts.createInstance(mainElement);
    } finally {
      AppLoading.destroy();
    }
  }
}

App.init();
