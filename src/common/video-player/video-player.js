export class VideoPlayer {
  #video = null;
  #onToggleClick = null;
  #container = null;
  #playButton = null;
  #controls = null;
  init(src) {
    this.#container = document.createElement("div");
    this.#container.className = "video-player";
    this.#video = document.createElement("video");
    this.#video.className = "video-element";
    this.#video.src = src;
    this.#video.playsInline = true;
    this.#video.loop = true;
    this.#video.controls = false;
    this.#onToggleClick = this.onToggleClick.bind(this);
    this.#video.addEventListener("click", this.#onToggleClick);
    this.#container.appendChild(this.#video);
    this.initControls();
  }
  initControls() {
    this.#controls = document.createElement("div");
    this.#controls.className = "video-player__controls";
    this.#playButton = document.createElement("button");
    this.#playButton.className = "video-player__play-button";
    this.#playButton.innerHTML =
      "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='5 3 19 12 5 21 5 3'/></svg>";
    this.#playButton.addEventListener("click", this.#onToggleClick);
    this.#controls.appendChild(this.#playButton);
    this.#container.appendChild(this.#controls);
    this.#syncButtonState();
  }
  onToggleClick() {
    if (this.#video.paused) {
      this.play();
    } else {
      this.pause();
    }
  }
  play() {
    this.#video.play().catch(() => {});
    this.#syncButtonState();
  }
  pause() {
    this.#video.pause();
    this.#syncButtonState();
  }
  getVideoContainer() {
    return this.#container;
  }
  playing() {
    return !this.#video.paused;
  }
  destroy() {
    this.#video.removeEventListener("click", this.#onToggleClick);
    this.#playButton.removeEventListener("click", this.#onToggleClick);
    this.#container.remove();
  }

  #syncButtonState() {
    if (this.playing()) {
      this.#controls.classList.add("video-player__controls--playing");
    } else {
      this.#controls.classList.remove("video-player__controls--playing");
    }
  }
}
