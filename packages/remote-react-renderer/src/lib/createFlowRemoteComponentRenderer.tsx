import { filterRemoteProps } from "@/lib/filterRemoteProps";
import { isReactSuspendedStyle, isStyleProp } from "@/lib/propClassifiers";
import type { RemoteComponentRendererProps } from "@mittwald/remote-dom-react/host";
import { createRemoteComponentRenderer } from "@mittwald/remote-dom-react/host";
import { FlowRemoteElement } from "@mittwald/flow-remote-elements";
import type { FlowRemoteElementMetaData } from "@mittwald/flow-remote-elements";
import { Version } from "@mittwald/flow-remote-core";
import { useWarnDeprecation } from "@mittwald/flow-react-components";
import { type ComponentType } from "react";
import { mapValues, omit } from "remeda";

const mapProperty = (val: unknown, key: string) => {
  if (isStyleProp(key)) {
    if (isReactSuspendedStyle(val)) {
      return {
        display: "none",
      };
    }
    return {};
  }
  return val;
};

interface Options {
  /** Props the component takes on the host that a remote must not set. */
  ignoredProps?: readonly string[];
}

export const createFlowRemoteComponentRenderer = <P extends object>(
  name: string,
  Component: ComponentType<P>,
  options: Options = {},
): ComponentType<RemoteComponentRendererProps> => {
  const { ignoredProps = [] } = options;

  function HostComponent(props: P & FlowRemoteElementMetaData) {
    const warnDeprecation = useWarnDeprecation();
    for (const ignoredProp of ignoredProps) {
      if ((props as Record<string, unknown>)[ignoredProp] !== undefined) {
        warnDeprecation(
          `The '${ignoredProp}' prop of '${name}' is not available to remote components and is ignored. Remove it.`,
        );
      }
    }

    const hostComponentProps = omit(
      filterRemoteProps(mapValues(props, (v, k) => mapProperty(v, k))),
      ignoredProps,
    ) as P & FlowRemoteElementMetaData;

    const {
      [FlowRemoteElement.versionPropertyName]: version = Version.v1,
      [FlowRemoteElement.initializationPropertyName]: initialized = false,
      ...restProps
    } = hostComponentProps;

    if (version >= Version.v3) {
      // "initialized" handling introduced in version 3
      if (!initialized) {
        return null;
      }
    }

    return <Component {...(restProps as P)} />;
  }
  HostComponent.displayName = `FlowRemoteRenderer(${name})`;
  return createRemoteComponentRenderer(HostComponent, {
    name: `RemoteRenderer(${name})`,
  });
};
