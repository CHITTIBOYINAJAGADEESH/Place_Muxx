import logger from "./logger";

export const requestFullscreen = async (element = document.documentElement) => {
  try {
    if (document.fullscreenElement) {
      logger.info("Browser is already in fullscreen mode.");
      return;
    }
    
    if (element.requestFullscreen) {
      await element.requestFullscreen();
    } else if (element.mozRequestFullScreen) { // Firefox
      await element.mozRequestFullScreen();
    } else if (element.webkitRequestFullscreen) { // Chrome, Safari and Opera
      await element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) { // IE/Edge
      await element.msRequestFullscreen();
    } else {
      logger.warn("Fullscreen API is not supported in this browser.");
    }
  } catch (error) {
    logger.error("Failed to request fullscreen mode:", error);
    throw error;
  }
};

export const exitFullscreen = async () => {
  try {
    if (!document.fullscreenElement) {
      return;
    }
    
    if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.mozCancelFullScreen) {
      await document.mozCancelFullScreen();
    } else if (document.webkitExitFullscreen) {
      await document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      await document.msExitFullscreen();
    }
  } catch (error) {
    logger.error("Failed to exit fullscreen mode:", error);
  }
};

export const isFullscreenActive = () => {
  return !!document.fullscreenElement;
};
