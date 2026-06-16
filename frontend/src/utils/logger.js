const IS_DEV = import.meta.env.DEV;

const logger = {
  info: (...args) => {
    if (IS_DEV) console.info("[PlaceMux INFO]", ...args);
  },
  warn: (...args) => {
    if (IS_DEV) console.warn("[PlaceMux WARN]", ...args);
  },
  error: (...args) => {
    console.error("[PlaceMux ERROR]", ...args);
  },
  debug: (...args) => {
    if (IS_DEV) console.debug("[PlaceMux DEBUG]", ...args);
  }
};

export default logger;
