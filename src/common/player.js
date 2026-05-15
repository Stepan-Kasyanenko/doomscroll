export class Player {
  #video = null;
  #onClick = null;
  init(src) {
    this.#video = document.createElement("video");
    this.#video.className = "video-element";
    this.#video.src = src;
    this.#video.playsInline = true;
    this.#video.loop = true;
    this.#video.controls = false;
    this.#onClick = this.onClick.bind(this);
    this.#video.addEventListener("click", this.#onClick);
  }
  onClick() {
    if (this.#video.paused) {
      this.#video.play().catch(() => {});
    } else {
      this.#video.pause();
    }
  }
  play() {
    this.#video.play().catch(() => {});
  }
  pause() {
    this.#video.pause();
  }
  getVideo() {
    return this.#video;
  }
  destroy() {
    this.#video.removeEventListener("click", this.#onClick);
    this.#video.remove();
  }
}
