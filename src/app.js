import { Shorts } from "./features/shorts/component/shorts.js";
import { AppLoading } from "./common/app-loading/app-loading.js";
import { Theme } from "./util/theme.js";
import { ThemeToggle } from "./common/theme-toggle/theme-toggle.js";

export class App {
  static async init() {
    const mainElement = document.querySelector("main");

    Theme.init();
    ThemeToggle.create(document.body);

    const appLoading = AppLoading.createInstance();
    try {
      await Shorts.createInstance(mainElement);
    } finally {
      appLoading.destroy();
    }
  }
}

App.init();
