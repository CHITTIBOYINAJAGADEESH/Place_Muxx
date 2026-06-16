import logger from "../utils/logger";

let dependenciesPromise = null;
let cachedModel = null;
let modelLoadingPromise = null;

const loadScript = (id, src) => {
  return new Promise((resolve, reject) => {
    if (document.getElementById(id)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = (err) => reject(err);
    document.body.appendChild(script);
  });
};

const tfService = {
  loadDependencies: () => {
    if (dependenciesPromise) return dependenciesPromise;

    dependenciesPromise = (async () => {
      logger.info("Injecting proctoring third-party scripts...");
      
      // Inject TensorFlow.js
      if (!window.tf) {
        await loadScript("tfjs-script", "https://cdn.jsdelivr.net/npm/@tensorflow/tfjs");
      }
      
      // Inject COCO-SSD
      if (!window.cocoSsd) {
        await loadScript("cocossd-script", "https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd");
      }
      
      // Inject OpenCV.js
      if (!window.cv) {
        // We do not await OpenCV script load directly, we let it compile asynchronously,
        // but we'll monitor its availability.
        loadScript("opencv-script", "https://cdn.jsdelivr.net/npm/@techstardn/opencv-js@4.5.4-beta.1/opencv.js")
          .catch(err => logger.error("OpenCV script injection failed", err));
      }

      // Configure TensorFlow.js backend
      if (window.tf) {
        await window.tf.ready();
        if (window.tf.findBackend("webgl")) {
          await window.tf.setBackend("webgl");
          logger.info("TensorFlow.js WebGL backend initialized successfully.");
        } else {
          logger.info("TensorFlow.js WebGL backend not found. Using CPU/default backend.");
        }
      }
    })();

    return dependenciesPromise;
  },

  loadModel: async () => {
    if (cachedModel) return cachedModel;
    if (modelLoadingPromise) return modelLoadingPromise;

    modelLoadingPromise = (async () => {
      await tfService.loadDependencies();
      
      // Wait for scripts compilation in window globals
      await new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (window.tf && window.cocoSsd) {
            clearInterval(checkInterval);
            resolve();
          }
        }, 100);
      });

      logger.info("Loading COCO-SSD object detection model...");
      cachedModel = await window.cocoSsd.load();
      logger.info("COCO-SSD model loaded successfully.");
      return cachedModel;
    })();

    return modelLoadingPromise;
  },

  detect: async (videoElement) => {
    if (!cachedModel) {
      throw new Error("Proctoring model is not loaded yet.");
    }
    return cachedModel.detect(videoElement);
  },

  isCvReady: () => {
    return !!(window.cv && window.cv.Mat);
  }
};

export default tfService;
