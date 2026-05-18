export class AppQueryParam {
  static get(paramName) {
    const raw = new URLSearchParams(window.location.search).get(paramName);
    const page = Number.parseInt(raw ?? "0", 10);
    return Number.isFinite(page) && page >= 0 ? page : 0;
  }

  static set(paramName, page) {
    const url = new URL(window.location.href);
    url.searchParams.set(paramName, String(page));
    history.replaceState(null, "", url);
  }
}
