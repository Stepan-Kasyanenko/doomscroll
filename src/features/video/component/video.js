import { VideoApiService } from "../service/video-api.service.js";
import { VideoPlayer } from "../../../common/video-player/video-player.js";

const VISIBILITY_HALF = 0.5;

function applyVisibility(container, ratio) {
  const player = VideoPlayer.getByHost(container);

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

const createIntersectionObserver = (appVideoContainer) => {
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        applyVisibility(entry.target, entry.intersectionRatio);
      });
    },
    { root: appVideoContainer, threshold: [0.1, 0.5, 1] }
  );

  const videoContainers =
    appVideoContainer.querySelectorAll(".video-container");

  videoContainers.forEach((videoContainer) => {
    intersectionObserver.observe(videoContainer);
  });
};

const createAppVideoContainer = (mainElement) => {
  const appVideoContainer = document.createElement("div");
  appVideoContainer.className = "app-video-container";
  mainElement.appendChild(appVideoContainer);
  return appVideoContainer;
};

const createVideoContainers = async (appVideoContainer) => {
  const sources = await VideoApiService.getVideoSources();

  sources.forEach((source) => {
    const videoContainer = document.createElement("div");
    videoContainer.className = "video-container";
    appVideoContainer.appendChild(videoContainer);
    new VideoPlayer(videoContainer, source);
  });
};

const initVideos = async (mainElement) => {
  const appVideoContainer = createAppVideoContainer(mainElement);
  await createVideoContainers(appVideoContainer);
  createIntersectionObserver(appVideoContainer);
};

export const Video = {
  init: initVideos,
};
