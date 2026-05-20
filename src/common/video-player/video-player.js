import { LoadStyle } from "../../util/load-style.js";

const PLAY_ICON =
  "<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polygon points='5 3 19 12 5 21 5 3'/></svg>";

await LoadStyle.load("src/common/video-player/video-player.css");

export class VideoPlayer {
  static #byHost = new WeakMap();
  #video = null;
  #onToggleClick = null;
  #container = null;
  #hostContainer = null;
  #playButton = null;
  #controls = null;
  #source = null;
  #connected = false;

  constructor(hostContainer, source) {
    this.#hostContainer = hostContainer;
    this.#source = source;
    VideoPlayer.#byHost.set(this.#hostContainer, this);
    this.#hostContainer.style.backgroundImage = `url(${this.#source.image})`;
  }
  destroy() {
    this.disconnect();
    VideoPlayer.removeByHost(this.#hostContainer);
  }
  static getByHost(hostContainer) {
    return VideoPlayer.#byHost.get(hostContainer);
  }
  static removeByHost(hostContainer) {
    VideoPlayer.#byHost.delete(hostContainer);
  }
  get hostContainer() {
    return this.#hostContainer;
  }
  initControls() {
    this.#controls = document.createElement("div");
    this.#controls.className = "video-player__controls";
    this.#playButton = document.createElement("button");
    this.#playButton.className = "video-player__play-button";
    this.#playButton.innerHTML = PLAY_ICON;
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
  connect() {
    if (!this.#connected) {
      this.#connected = true;
      this.#container = document.createElement("div");
      this.#container.className = "video-player";
      this.#video = document.createElement("video");
      this.#video.className = "video-element";
      this.#video.playsInline = true;
      this.#video.loop = true;
      this.#video.controls = false;
      this.#video.muted = true;
      this.#video.src = this.#source.src;
      this.#onToggleClick = this.onToggleClick.bind(this);
      this.#video.addEventListener("click", this.#onToggleClick);
      this.#container.appendChild(this.#video);
      this.#hostContainer.appendChild(this.#container);
      this.#hostContainer.style.backgroundImage = `none`;

      this.initControls();
    }
  }
  disconnect() {
    if (this.#connected) {
      this.#connected = false;
      this.#video.removeEventListener("click", this.#onToggleClick);
      this.#playButton.removeEventListener("click", this.#onToggleClick);
      this.#container.remove();
      this.#hostContainer.style.backgroundImage = `url(${this.#source.image})`;
    }
  }
  play() {
    if (!this.#connected) {
      return;
    }
    if (this.playing()) {
      return;
    }
    this.#video.play().catch(() => {});
    this.#syncButtonState();
  }
  pause() {
    if (!this.#connected) {
      return;
    }
    if (!this.playing()) {
      return;
    }
    this.#video.pause();
    this.#syncButtonState();
  }
  playing() {
    if (!this.#connected) {
      return false;
    }
    return !this.#video.paused;
  }
  #syncButtonState() {
    if (!this.#connected) {
      return;
    }
    if (this.playing()) {
      this.#controls.classList.add("video-player__controls--playing");
    } else {
      this.#controls.classList.remove("video-player__controls--playing");
    }
  }
}
