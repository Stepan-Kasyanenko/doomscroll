import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";
import { AppQueryParam } from "../../../util/app-query-param.js";
import { LoadStyle } from "../../../util/load-style.js";

const VISIBILITY_HALF = 0.5;
const PAGE_QUERY_PARAM = "page";

export class Shorts {
  #visibilityObserver = null;
  #appContainer = null;
  #mainElement = null;

  static async init(mainElement) {
    const shorts = new Shorts(mainElement);
    await Promise.all([
      LoadStyle.load("src/features/shorts/component/shorts.css"),
      VideoPlayer.init(),
    ]);
    return shorts.init();
  }

  constructor(mainElement) {
    this.#mainElement = mainElement;
  }

  async init() {
    this.#createAppContainer();
    this.#createVisibilityObserver();
    await this.#loadInitialPlayers();
  }

  #processVideo(container, ratio) {
    const player = VideoPlayer.getByHost(container);
    if (!player) {
      return;
    }

    if (ratio <= 0.1) {
      player.pause();
      setTimeout(() => {
        player.disconnect();
      }, 350);
    } else if (ratio > VISIBILITY_HALF) {
      player.connect();
      player.play();
    } else {
      player.pause();
    }
  }

  #createVisibilityObserver() {
    this.#visibilityObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.#processVideo(entry.target, entry.intersectionRatio);
        });
      },
      { root: this.#appContainer, threshold: [0.1, 0.5, 1] }
    );
  }

  #observePlayers(videoPlayers) {
    videoPlayers.forEach((videoPlayer) => {
      this.#visibilityObserver.observe(videoPlayer.hostContainer);
    });
  }

  #createAppContainer() {
    this.#appContainer = document.createElement("div");
    this.#appContainer.className = "app-shorts";
    this.#mainElement.appendChild(this.#appContainer);
  }

  #createVideoPlayers(sources) {
    return sources.map((source, index) => {
      const videoContainer = document.createElement("div");
      videoContainer.className = "app-shorts__container";
      videoContainer.id = `video-${index}`;
      this.#appContainer.appendChild(videoContainer);
      return new VideoPlayer(videoContainer, source);
    });
  }

  async #loadShorts(page) {
    return VideoApiService.getVideoSources(page);
  }

  async #loadInitialPlayers() {
    const page = AppQueryParam.get(PAGE_QUERY_PARAM);
    const sources = await this.#loadShorts(page);
    const videoPlayers = this.#createVideoPlayers(sources);
    this.#observePlayers(videoPlayers);
  }
}
