import logger from "../utils/logger";

let activeStream = null;
let streamPromise = null;

const mediaService = {
  getStream: async (constraints = { video: true, audio: true }) => {
    // If there is an active stream with valid, open tracks, return it
    if (
      activeStream &&
      activeStream.getTracks().length > 0 &&
      activeStream.getTracks().every((track) => track.readyState === "live")
    ) {
      logger.info("Using cached active media stream.");
      return activeStream;
    }

    // Prevent duplicate concurrent requests (e.g. StrictMode mounts)
    if (streamPromise) {
      logger.info("Awaiting pending media stream request...");
      return streamPromise;
    }

    logger.info("Requesting new hardware media stream...");
    streamPromise = (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        activeStream = stream;
        return stream;
      } catch (error) {
        logger.error("Failed to acquire camera/mic media stream:", error);
        throw error;
      } finally {
        streamPromise = null;
      }
    })();

    return streamPromise;
  },

  stopStream: () => {
    if (activeStream) {
      logger.info("Stopping all media stream tracks...");
      activeStream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch (e) {
          logger.error("Failed to stop track:", e);
        }
      });
      activeStream = null;
    }
  },
};

export default mediaService;
