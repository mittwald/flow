import type { PropsWithChildren } from "react";
import type { AlphaColor } from "@/lib/types/props";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { PropsContextProvider } from "@/lib/propsContext";
import { contentColorScope } from "@/lib/propsContext/contentColor";

export interface ContentColorScopeProps
  extends PropsWithChildren, Omit<FlowComponentProps, "ref"> {
  /**
   * The content color for everything inside. `dark` and `light` switch with the
   * theme, `dark-static` and `light-static` stay the same in both themes.
   */
  color: AlphaColor;
}

/**
 * @flowStatus beta, new
 * @flr-generate all
 */
export const ContentColorScope = flowComponent(
  "ContentColorScope",
  (props) => {
    const { color, children } = props;

    return (
      <PropsContextProvider props={contentColorScope(color)}>
        {children}
      </PropsContextProvider>
    );
  },
  { type: "layout" },
);

export default ContentColorScope;
