import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";
import { AppQueryParam } from "../../../util/app-query-param.js";
import { LoadStyle } from "../../../util/load-style.js";

await LoadStyle.load("src/features/shorts/component/shorts.css");

export class Shorts {
  static #PAGE_QUERY_PARAM = "page";
  static #VISIBILITY_HALF = 0.5;
  static #VISIBILITY_LOAD_MORE = 0.2;

  #visibilityShortsObserver = null;
  #visibilityLoadMoreObserver = null;
  #appContainer = null;
  #mainElement = null;

  #loadingNextElement = null;
  #loadingPreviousElement = null;

  #loadingMore = false;

  static async init(mainElement) {
    const shorts = new Shorts(mainElement);
    return shorts.init();
  }

  constructor(mainElement) {
    this.#mainElement = mainElement;
  }

  async init() {
    this.#createAppContainer();
    this.#createVisibilityShortsObserver();
    this.#createVisibilityLoadMoreObserver();

    await this.#initPlayers(this.currentPage);
    this.#createLoadingMoreElements();
  }

  #createLoadingMoreElements() {
    this.#loadingNextElement = this.#createLoadingMoreElement(true);
    this.#loadingPreviousElement = this.#createLoadingMoreElement(false);

    this.#appContainer.append(this.#loadingNextElement);
    this.#appContainer.prepend(this.#loadingPreviousElement);
    this.#visibilityLoadMoreObserver.observe(this.#loadingNextElement);
    this.#visibilityLoadMoreObserver.observe(this.#loadingPreviousElement);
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
    } else if (ratio > Shorts.#VISIBILITY_HALF) {
      player.connect();
      player.play();
    } else {
      player.pause();
    }
  }

  #createVisibilityShortsObserver() {
    this.#visibilityShortsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.#processVideo(entry.target, entry.intersectionRatio);
        });
      },
      { root: this.#appContainer, threshold: [0.1, 0.5, 1] }
    );
  }

  #createVisibilityLoadMoreObserver() {
    this.#visibilityLoadMoreObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.#processLoadMore(entry.target, entry.intersectionRatio);
        });
      },
      { root: this.#appContainer, threshold: [Shorts.#VISIBILITY_LOAD_MORE] }
    );
  }

  #createAppContainer() {
    this.#appContainer = document.createElement("div");
    this.#appContainer.className = "app-shorts";
    this.#mainElement.appendChild(this.#appContainer);
  }

  #createVideoPlayers(sources, append = true) {
    sources.forEach((source, index) => {
      const videoContainer = document.createElement("div");
      videoContainer.className = "app-shorts__container";
      videoContainer.id = `video-${index}`;
      if (append) {
        this.#appContainer.appendChild(videoContainer);
      } else {
        this.#appContainer.prepend(videoContainer);
      }
      this.#visibilityShortsObserver.observe(videoContainer);
      new VideoPlayer(videoContainer, source);
    });
  }

  #createLoadingMoreElement(next) {
    const loadNextElement = document.createElement("div");
    loadNextElement.className = `app-shorts__loading-more app-shorts__loading-more${next ? "--next" : "--previous"}`;
    loadNextElement.innerHTML = "Loading more videos...";
    return loadNextElement;
  }

  #processLoadMore(container, ratio) {
    if (ratio < Shorts.#VISIBILITY_LOAD_MORE) {
      return;
    }
    if (this.#loadingNextElement === container) {
      this.#loadNextPage();
    }
    if (this.#loadingPreviousElement === container) {
      this.#loadPreviousPage();
    }
  }

  async #initPlayers(page, append = true) {
    if (this.#loadingMore) {
      return;
    }
    this.#loadingMore = true;
    try {
      const sources = await VideoApiService.getVideoSources(page);
      this.#createVideoPlayers(sources, append);
    } finally {
      this.#loadingMore = false;
    }
  }

  async #loadNextPage() {
    if (this.#loadingMore) {
      return;
    }
    const nextPage = this.currentPage + 1;
    await this.#initPlayers(nextPage, true);
    this.#appContainer.appendChild(this.#loadingNextElement);
    this.currentPage = nextPage;
  }

  async #loadPreviousPage() {
    if (this.#loadingMore) {
      return;
    }
    if (this.currentPage === 1) {
      return;
    }
    const previousPage = this.currentPage - 1;
    await this.#initPlayers(previousPage, false);
    this.currentPage = previousPage;
    this.#appContainer.prepend(this.#loadingPreviousElement);
  }

  get currentPage() {
    let page = AppQueryParam.getNumber(Shorts.#PAGE_QUERY_PARAM, 1);
    if (page < 1) {
      page = 1;
    }
    return page;
  }

  set currentPage(page) {
    AppQueryParam.set(Shorts.#PAGE_QUERY_PARAM, page);
  }
}
