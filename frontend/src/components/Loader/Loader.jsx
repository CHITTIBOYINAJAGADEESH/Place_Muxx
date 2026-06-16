import React from "react";
import "./Loader.css";

const Loader = ({ size = "md", text, fullScreen = false }) => {
  const content = (
    <div
      className="loader-content"
      role="status"
      aria-label={text || "Loading"}
    >
      <div className={`loader-ring loader-ring--${size}`}>
        <div />
        <div />
        <div />
        <div />
      </div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="loader-fullscreen">{content}</div>;
  }

  return content;
};

export default Loader;
