import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";
import { AppQueryParam } from "../../../util/app-query-param.js";
import { LoadStyle } from "../../../util/load-style.js";
import { AppError } from "../../../common/app-error/app-error.js";

await LoadStyle.load("src/features/shorts/component/shorts.css");

export class Shorts {
  static #PAGE_QUERY_PARAM = "page";
  static #VISIBILITY_HALF = 0.5;
  static #VISIBILITY_LOAD_MORE = 0.2;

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
    const page = container.getAttribute("data-page");
    if (page && page !== this.#currentPage) {
      this.#currentPage = parseInt(page, 10);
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
    sources.forEach((source, index) => {
      const videoContainer = document.createElement("div");
      videoContainer.className = "app-shorts__container";
      videoContainer.id = `video-${index}`;
      if (append) {
        this.#appContainer.appendChild(videoContainer);
      } else {
        this.#appContainer.prepend(videoContainer);
      }
      videoContainer.dataset[Shorts.#PAGE_SYMBOL] = page;
      videoContainer.setAttribute("data-page", page);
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

  #toggleLoadingPreviousElementVisibility(visible) {
    this.#loadingPreviousElement.style.visibility = visible
      ? "visible"
      : "hidden";
  }

  #toggleLoadingNextElementVisibility(visible) {
    this.#loadingNextElement.style.visibility = visible ? "visible" : "hidden";
  }

  #toggleLoadingElementsVisibility() {
    this.#toggleLoadingPreviousElementVisibility(this.#currentPage > 1);
    this.#toggleLoadingNextElementVisibility(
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
      Shorts.#instance.destroy();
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
