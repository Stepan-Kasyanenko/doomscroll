import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";
import { AppQueryParam } from "../../../util/app-query-param.js";
import { LoadStyle } from "../../../util/load-style.js";
import { AppError } from "../../../common/app-error/app-error.js";
import { AppLoading } from "../../../common/app-loading/app-loading.js";

await LoadStyle.load("src/features/shorts/component/shorts.css");

export class Shorts {
  static #PAGE_QUERY_PARAM = "page";
  static #VISIBILITY_HALF = 0.5;
  static #VISIBILITY_LOAD_MORE = 0.15;

  static #instance = null;

  #visibilityShortsObserver = null;
  #visibilityLoadMoreObserver = null;
  #appContainer = null;
  #mainElement = null;

  #loadingNextElement = null;
  #loadingPreviousElement = null;

  #loadingMore = false;
  #totalPages = 0;

  #currentPage = 0;

  #players = [];

  static #PAGE_SYMBOL = Symbol("PAGE_NUMBER");

  static async createInstance(mainElement) {
    if (Shorts.#instance) {
      Shorts.#instance.destroy();
      Shorts.#instance = null;
    }
    const shorts = new Shorts(mainElement);
    Shorts.#instance = shorts;
    await shorts.init();
  }

  constructor(mainElement) {
    this.#mainElement = mainElement;
  }

  async init() {
    this.#createAppContainer();
    this.#createVisibilityShortsObserver();
    this.#createVisibilityLoadMoreObserver();
    this.#loadCurrentPage();
    await this.#initPlayers(this.#currentPage);
    this.#createLoadingMoreElements();
  }

  destroy() {
    this.#visibilityShortsObserver.disconnect();
    this.#visibilityLoadMoreObserver.disconnect();
    this.#players.forEach((player) => {
      player.destroy();
    });
    this.#appContainer.remove();
  }

  #createLoadingMoreElements() {
    this.#loadingNextElement = this.#createLoadingMoreElement(true);
    this.#loadingPreviousElement = this.#createLoadingMoreElement(false);

    this.#appContainer.append(this.#loadingNextElement);
    this.#appContainer.prepend(this.#loadingPreviousElement);
    this.#visibilityLoadMoreObserver.observe(this.#loadingNextElement);
    this.#visibilityLoadMoreObserver.observe(this.#loadingPreviousElement);

    this.#toggleLoadingElementsVisibility();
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

  #processPage(container, ratio) {
    if (ratio > Shorts.#VISIBILITY_HALF) {
      return;
    }
    const page = Number(container.dataset[Shorts.#PAGE_SYMBOL]);
    if (page && page !== this.#currentPage) {
      this.#currentPage = page;
      this.#saveCurrentPage();
      this.#toggleLoadingElementsVisibility();
    }
  }

  #createVisibilityShortsObserver() {
    this.#visibilityShortsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          this.#processVideo(entry.target, entry.intersectionRatio);
          this.#processPage(entry.target, entry.intersectionRatio);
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

  #createVideoPlayers(page, sources, append = true) {
    let videoContainerToScroll = null;
    const firstVideoContainer = this.#players[0]?.hostContainer;
    sources.forEach((source, index) => {
      const videoContainer = document.createElement("div");
      videoContainer.className = "app-shorts__container";
      videoContainer.id = `video-${index}`;
      if (append) {
        this.#appContainer.appendChild(videoContainer);
      } else {
        this.#appContainer.insertBefore(videoContainer, firstVideoContainer);
      }
      videoContainer.dataset[Shorts.#PAGE_SYMBOL] = page;
      this.#visibilityShortsObserver.observe(videoContainer);
      if (append && index === 0) {
        videoContainerToScroll = videoContainer;
      }
      if (!append && index === sources.length - 1) {
        videoContainerToScroll = videoContainer;
      }
      const player = new VideoPlayer(videoContainer, source);
      this.#players.push(player);
    });

    if (videoContainerToScroll) {
      videoContainerToScroll.scrollIntoView();
    }
  }

  #createLoadingMoreElement(next) {
    const loadNextElement = document.createElement("div");
    loadNextElement.className = `app-shorts__loading-more`;
    AppLoading.createInstance(loadNextElement);
    return loadNextElement;
  }

  #toggleLoadingElementVisibility(element, visible) {
    if (visible) {
      element.classList.remove("app-shorts__loading-more--hidden");
    } else {
      element.classList.add("app-shorts__loading-more--hidden");
    }
  }

  #toggleLoadingNextElementVisibility(visible) {
    this.#loadingNextElement.style.visibility = visible ? "" : "hidden";
  }

  #toggleLoadingElementsVisibility() {
    this.#toggleLoadingElementVisibility(
      this.#loadingPreviousElement,
      this.#currentPage > 1
    );
    this.#toggleLoadingElementVisibility(
      this.#loadingNextElement,
      this.#currentPage < this.#totalPages
    );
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

  async #initPlayers(page, append) {
    if (this.#loadingMore) {
      return;
    }
    this.#loadingMore = true;
    try {
      const sources = await VideoApiService.getVideoSources(page);
      this.#createVideoPlayers(page, sources.sources, append);
      this.#totalPages = sources.totalPages;
    } catch (error) {
      AppError.createInstance(document.body);
      this.destroy();
    } finally {
      this.#loadingMore = false;
    }
  }

  async #loadNextPage() {
    if (this.#loadingMore) {
      return;
    }
    if (this.#currentPage >= this.#totalPages) {
      return;
    }
    await this.#initPlayers(this.#currentPage + 1, true);
    this.#currentPage++;
    this.#saveCurrentPage();
    this.#appContainer.appendChild(this.#loadingNextElement);
    this.#toggleLoadingElementsVisibility();
  }

  async #loadPreviousPage() {
    if (this.#loadingMore) {
      return;
    }
    if (this.#currentPage === 1) {
      return;
    }
    await this.#initPlayers(this.#currentPage - 1, false);
    this.#currentPage--;
    this.#saveCurrentPage();
    this.#appContainer.prepend(this.#loadingPreviousElement);
    this.#toggleLoadingElementsVisibility();
  }

  #saveCurrentPage() {
    AppQueryParam.set(Shorts.#PAGE_QUERY_PARAM, this.#currentPage);
  }

  #loadCurrentPage() {
    this.#currentPage = AppQueryParam.getNumber(Shorts.#PAGE_QUERY_PARAM, 1);
    if (this.#currentPage < 1) {
      this.#currentPage = 1;
    }
  }
}
