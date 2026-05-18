export class LoadStyle {
  static async load(url) {
    if (document.querySelector(`link[href="${url}"]`)) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const link = document.createElement("link");
      link.href = url;
      link.rel = "stylesheet";
      document.head.appendChild(link);
      link.onload = () => {
        resolve();
      };
      link.onerror = () => {
        reject(new Error(`Failed to load stylesheet: ${url}`));
      };
    });
  }
}
