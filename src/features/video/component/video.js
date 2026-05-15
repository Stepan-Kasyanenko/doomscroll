import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";

const VISIBILITY_HALF = 0.5;

function attachVideo(container) {
  const player = new VideoPlayer();
  player.init(container.dataset.src);
  container.style.backgroundImage = "none";
  container.appendChild(player.getVideoContainer());
  player.play();
}

function applyVisibility(container, ratio) {
  const video = container.querySelector("video");

  if (ratio <= 0.1) {
    if (video) {
      video.pause();
    }
    setTimeout(() => {
      container.style.backgroundImage = `url(${container.dataset.image})`;
      if (video) {
        video.remove();
      }
    }, 350);
    return;
  }

  if (ratio > VISIBILITY_HALF) {
    if (!video) {
      attachVideo(container, true);
    } else {
      video.play().catch(() => {});
    }
    return;
  }

  if (video) {
    video.pause();
  }
}

const initVideos = async (mainElement) => {
  const appVideoContainer = document.createElement("div");
  appVideoContainer.className = "app-video-container";
  mainElement.appendChild(appVideoContainer);
  const sources = await VideoApiService.getVideoSources();

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        applyVisibility(entry.target, entry.intersectionRatio);
      });
    },
    { root: appVideoContainer, threshold: [0.1, 0.5, 1] }
  );
  sources.forEach((source, index) => {
    const videoContainer = document.createElement("div");
    videoContainer.id = `video-${index + 1}`;
    videoContainer.className = "video-container";
    videoContainer.dataset.src = source.src;
    videoContainer.dataset.image = source.image;
    appVideoContainer.appendChild(videoContainer);
    intersectionObserver.observe(videoContainer);
  });
};

export const Video = {
  init: initVideos,
};
