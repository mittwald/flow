import type {
  FlowComponentName,
  FlowComponentProps as FlowComponentPropsOfName,
} from "@/components/propTypes";
import type {
  ComponentProps,
  ComponentType,
  FunctionComponent,
  ReactElement,
  ReactNode,
  RefAttributes,
} from "react";
import { cloneElement, memo } from "react";
import type { PropsWithTunnel } from "@/lib/types/props";
import SlotContextProvider from "@/lib/slotContext/SlotContextProvider";
import { useProps } from "@/lib/hooks/useProps";
import { useComponentPropsContext } from "@/lib/propsContext/propsContext";
import { ComponentPropsContextProvider } from "@/components/ComponentPropsContextProvider";
import { ClearPropsContext } from "@/components/ClearPropsContext";
import { PropsContextProvider } from "@/lib/propsContext/components/PropsContextProvider";
import { contentColorPassed } from "@/lib/propsContext/contentColor";
import { isAlphaColor } from "@/lib/types/props";
import ClearPropsContextView from "@/views/ClearPropsContextView";
import { UiComponentTunnelProvider } from "@/components/UiComponentTunnel/UiComponentTunnelProvider";
import { UiComponentTunnelEntry } from "@/components/UiComponentTunnel/UiComponentTunnelEntry";
import {
  useReportComponentUsage,
  ViewCompositionReset,
} from "@/components/ComponentUsageProvider";

type RefType<T> = T extends RefAttributes<infer R> ? R : undefined;

/* Props without `ref` (e.g. `Omit<FlowComponentProps, "ref">`) get none added. */
type RefAttributesOf<P> = "ref" extends keyof P
  ? RefAttributes<RefType<P>>
  : unknown;

export interface FlowComponentProps<R = HTMLDivElement>
  extends PropsWithTunnel, RefAttributes<R> {
  /**
   * A React element the component is wrapped with. The element is cloned and
   * receives the component as its only child — useful to render the component
   * inside a link, a tooltip trigger or any other wrapper without changing the
   * surrounding markup. `null` takes a wrapper a surrounding props context set
   * back off, the way `tunnel: null` does for a tunnel.
   */
  wrapWith?: ReactElement | null;
}

export type FlowComponentImplementationProps<C extends FlowComponentName> =
  Omit<FlowComponentPropsOfName<C>, keyof FlowComponentProps> &
    RefAttributesOf<FlowComponentPropsOfName<C>>;

type FlowComponentImplementationType<C extends FlowComponentName> =
  ComponentType<FlowComponentImplementationProps<C>>;

type FlowComponentType<C extends FlowComponentName> = FunctionComponent<
  FlowComponentPropsOfName<C> & RefAttributesOf<FlowComponentPropsOfName<C>>
>;

export type FlowComponentProvisionType = "provider" | "ui" | "layout";

interface Options {
  type?: FlowComponentProvisionType;
  isRemoteComponent?: boolean;
  /**
   * Lets the component's own alpha `color` reach its content through the
   * cleared props context: its labels, buttons and text take that color.
   */
  passContentColor?: boolean;
}

export function flowComponent<C extends FlowComponentName>(
  componentName: C,
  ImplementationComponentType: FlowComponentImplementationType<C>,
  options: Options = {},
): FlowComponentType<C> {
  type Props = FlowComponentPropsOfName<C> &
    RefAttributesOf<FlowComponentPropsOfName<C>>;

  const {
    type = "ui",
    isRemoteComponent = false,
    passContentColor = false,
  } = options;

  const MemoizedImplementationComponentType = memo(ImplementationComponentType);

  function Component(props: Props) {
    const isViewComposition = useReportComponentUsage(componentName);

    const { tunnel, wrapWith, ...propsWithContext } = useProps(
      componentName,
      props as FlowComponentPropsOfName<C>,
    ) as FlowComponentProps<RefType<FlowComponentPropsOfName<C>>>;

    const implementationTypeProps = propsWithContext as ComponentProps<
      typeof ImplementationComponentType
    >;

    const componentProps = useComponentPropsContext(componentName);

    ImplementationComponentType.displayName = `FlowComponentImpl(${componentName})`;

    let element: ReactNode = (
      <MemoizedImplementationComponentType {...implementationTypeProps} />
    );

    if (type === "ui" || type === "layout") {
      element = (
        <UiComponentTunnelProvider component={componentName}>
          {element}
        </UiComponentTunnelProvider>
      );
    }

    element = (
      <ComponentPropsContextProvider componentProps={componentProps}>
        {element}
      </ComponentPropsContextProvider>
    );

    const contentColor =
      passContentColor &&
      "color" in propsWithContext &&
      typeof propsWithContext.color === "string" &&
      isAlphaColor(propsWithContext.color)
        ? propsWithContext.color
        : undefined;

    if (contentColor) {
      element = (
        <PropsContextProvider props={contentColorPassed(contentColor)}>
          {element}
        </PropsContextProvider>
      );
    }

    if (type === "ui") {
      /**
       * Protect the inside of UI components for accidental prop changes through
       * the Props Context.
       */
      if (isRemoteComponent) {
        element = <ClearPropsContext>{element}</ClearPropsContext>;
      } else {
        /**
         * In case of a UI component that does not have a remote counterpart
         * (like the Modal component), the <ClearPropsContext> must be
         * additionally applied on the host side by using the
         * <ClearPropsContextView>.
         *
         * This prevents Props Contexts created by parent components on the host
         * side affecting the children of this UI component.
         */
        element = (
          <ClearPropsContext>
            <ClearPropsContextView>{element}</ClearPropsContextView>
          </ClearPropsContext>
        );
      }
    }

    if ("slot" in props && !!props.slot && typeof props.slot === "string") {
      element = (
        <SlotContextProvider slot={props.slot} component={componentName}>
          {element}
        </SlotContextProvider>
      );
    }

    if (wrapWith) {
      element = cloneElement(wrapWith, undefined, element);
    }

    if (tunnel) {
      element = (
        <UiComponentTunnelEntry
          id={tunnel.id}
          component={tunnel.component}
          staticEntryId={tunnel.staticEntryId}
        >
          {element}
        </UiComponentTunnelEntry>
      );
    }

    if (isViewComposition) {
      element = <ViewCompositionReset>{element}</ViewCompositionReset>;
    }

    return element;
  }

  Component.displayName = `FlowComponent(${componentName})`;
  return memo(Component);
}
