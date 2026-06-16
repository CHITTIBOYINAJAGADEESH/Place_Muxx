import { useEffect, useRef } from "react";

const useEventCleanup = (listenersConfig) => {
  const configRef = useRef(listenersConfig);

  useEffect(() => {
    configRef.current = listenersConfig;
  }, [listenersConfig]);

  useEffect(() => {
    const registered = configRef.current.map(({ target, event, options }) => {
      const proxyHandler = (e) => {
        const currentConfig = configRef.current.find(
          (item) => item.target === target && item.event === event
        );
        if (currentConfig && currentConfig.handler) {
          currentConfig.handler(e);
        }
      };

      if (target && target.addEventListener) {
        target.addEventListener(event, proxyHandler, options);
      }

      return { target, event, proxyHandler, options };
    });

    return () => {
      registered.forEach(({ target, event, proxyHandler, options }) => {
        if (target && target.removeEventListener) {
          target.removeEventListener(event, proxyHandler, options);
        }
      });
    };
  }, []); // Empty array guarantees registration once per mount
};

export default useEventCleanup;
