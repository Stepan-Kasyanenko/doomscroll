const STORAGE_KEY = "theme";
const THEMES = ["dark", "light"];

export class Theme {
  static getStored() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : "dark";
  }

  static apply(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(STORAGE_KEY, theme);
  }

  static init() {
    Theme.apply(Theme.getStored());
  }

  static toggle() {
    const next = Theme.getStored() === "dark" ? "light" : "dark";
    Theme.apply(next);
    return next;
  }

  static isDark() {
    return Theme.getStored() === "dark";
  }
}
