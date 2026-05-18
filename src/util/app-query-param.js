export class AppQueryParam {
  static get(paramName) {
    return new URLSearchParams(window.location.search).get(paramName);
  }

  static getNumber(paramName, defaultValue) {
    const raw = this.get(paramName);
    const num = Number.parseInt(raw ?? defaultValue, 10);
    return Number.isFinite(num) ? num : defaultValue;
  }

  static set(paramName, value) {
    const url = new URL(window.location.href);
    url.searchParams.set(paramName, String(value));
    history.replaceState(null, "", url);
  }
}
