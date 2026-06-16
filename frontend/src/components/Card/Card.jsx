import React from "react";
import "./Card.css";

const Card = ({
  children,
  className = "",
  padding = "md",
  shadow = "sm",
  hover = false,
}) => {
  return (
    <div
      className={`card card--pad-${padding} card--shadow-${shadow} ${hover ? "card--hover" : ""} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
