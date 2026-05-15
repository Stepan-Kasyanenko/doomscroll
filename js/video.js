const SOURCES = [
  {
    src: "/assets/videos/-425148686832983381.MP4",
    image: "/assets/video-previews/-425148686832983381.jpg",
  },
  {
    src: "/assets/videos/-1381854028232193089.MP4",
    image: "/assets/video-previews/-1381854028232193089.jpg",
  },
  {
    src: "/assets/videos/-2466797579047759691.MP4",
    image: "/assets/video-previews/-2466797579047759691.jpg",
  },
  {
    src: "/assets/videos/-2635594312504430960.MP4",
    image: "/assets/video-previews/-2635594312504430960.jpg",
  },
  {
    src: "/assets/videos/-6974447037748169156.MP4",
    image: "/assets/video-previews/-6974447037748169156.jpg",
  },
  {
    src: "/assets/videos/3698940505591559678.MP4",
    image: "/assets/video-previews/3698940505591559678.jpg",
  },
  {
    src: "/assets/videos/3746059563046546718.MP4",
    image: "/assets/video-previews/3746059563046546718.jpg",
  },
  {
    src: "/assets/videos/6702137189532704568.MP4",
    image: "/assets/video-previews/6702137189532704568.jpg",
  },
  {
    src: "/assets/videos/6737137111559968548.MP4",
    image: "/assets/video-previews/6737137111559968548.jpg",
  },
  {
    src: "/assets/videos/7578542087815133230.MP4",
    image: "/assets/video-previews/7578542087815133230.jpg",
  },
  {
    src: "/assets/videos/7870372071727092435.MP4",
    image: "/assets/video-previews/7870372071727092435.jpg",
  },
];

const VISIBILITY_HALF = 0.5;

const main = document.querySelector("main");

function attachVideo(container) {
  const video = document.createElement("video");
  container.style.backgroundImage = "none";
  video.src = container.dataset.src;
  video.playsInline = true;
  video.loop = true;
  video.controls = false;
  video.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  });
  container.appendChild(video);
  video.play().catch(() => {});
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

const intersectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      applyVisibility(entry.target, entry.intersectionRatio);
    });
  },
  { root: main, threshold: [0.1, 0.5, 1] }
);

const initVideos = () => {
  SOURCES.forEach((source, index) => {
    const videoContainer = document.createElement("div");
    videoContainer.id = `video-${index + 1}`;
    videoContainer.className = "video-container";
    videoContainer.dataset.src = source.src;
    videoContainer.dataset.image = source.image;
    const debugInfo = document.createElement("div");
    debugInfo.className = "debug-info";
    debugInfo.innerHTML = `ID: ${index + 1}<br>`;
    // videoContainer.appendChild(debugInfo);
    main.appendChild(videoContainer);
    intersectionObserver.observe(videoContainer);
  });
};

initVideos();
