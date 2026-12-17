import type { ComponentType } from "react";
import React, { Component } from "react";

const errorBoundary = (
  Element: ComponentType,
  errorCallback: (error: Error) => void,
) => {
  return class ErrorBoundary extends Component {
    override componentDidCatch(error: Error) {
      errorCallback(error);
    }

    override render() {
      return typeof Element === "function" ? (
        <Element />
      ) : React.isValidElement(Element) ? (
        Element
      ) : null;
    }
  };
};

export default errorBoundary;
