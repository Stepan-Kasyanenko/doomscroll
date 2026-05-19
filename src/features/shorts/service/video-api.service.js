// that's imitating the video API service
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

export const VideoApiService = {
  // that's imitating the video API service. Page is the page number.
  getVideoSources: async (page) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ sources: SOURCES, totalPages: 10 });
      }, 2000);
    });
  },
};
