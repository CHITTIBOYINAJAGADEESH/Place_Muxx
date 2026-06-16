import React, { forwardRef } from "react";
import "./Input.css";

const Input = forwardRef(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightElement,
      className = "",
      id,
      ...props
    },
    ref,
  ) => {
    const inputId = id || `input-${Math.random().toString(36).slice(2)}`;

    return (
      <div className={`input-group ${error ? "input-group--error" : ""}`}>
        {label && (
          <label className="input-label" htmlFor={inputId}>
            {label}
            {props.required && (
              <span className="input-required" aria-hidden>
                *
              </span>
            )}
          </label>
        )}
        <div className="input-wrapper">
          {leftIcon && (
            <span className="input-icon-left" aria-hidden>
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`input-field ${leftIcon ? "input-field--padded-left" : ""} ${rightElement ? "input-field--padded-right" : ""} ${className}`}
            aria-invalid={!!error}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            {...props}
          />

          {rightElement && (
            <span className="input-right-element">{rightElement}</span>
          )}
        </div>
        {error && (
          <p className="input-error" id={`${inputId}-error`} role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="input-hint" id={`${inputId}-hint`}>
            {hint}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
export default Input;
