import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  Suspense,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import styles from "./Modal.module.scss";
import clsx from "clsx";
import {
  dynamic,
  type PropsContext,
  PropsContextProvider,
} from "@/lib/propsContext";
import { OverlayController } from "@/lib/controller/overlay";
import { useOverlayContext } from "@/lib/controller/overlay/context";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import { Overlay, type OverlayProps } from "@/components/Overlay/Overlay";
import { Action } from "@/components/Action";
import { IconClose } from "@/components/Icon/components/icons";
import type { PropsWithClassName } from "@/lib/types/props";
import ButtonView from "@/views/ButtonView";
import DivView from "@/views/DivView";
import { OffCanvasSuspenseFallback } from "@/components/Modal/components/OffCanvasSuspenseFallback";
import { ConfirmUnsavedChangesModal } from "@/components/Modal/components/ConfirmUnsavedChangesModal/ConfirmUnsavedChangesModal";
import Wrap from "@/components/Wrap";
import { ClearPropsContext } from "@/components/ClearPropsContext/ClearPropsContext";
import ClearPropsContextView from "@/views/ClearPropsContextView";
import { useLocalizedStringFormatter } from "@/components/TranslationProvider";
import { useVirtualKeyboardVisible } from "@/lib/hooks/dom/useVirtualKeyboardVisible";
import useSelector from "@/lib/mobx/useSelector";
import locales from "./locales/*.locale.json";
import {
  modalStandInTitleContext,
  modalTitleContext,
} from "@/components/Modal/lib/titleContext";

type SupportedOverlayProps = Pick<
  OverlayProps,
  "isOpen" | "isDefaultOpen" | "onOpen" | "onClose" | "onOpenChange"
>;

export interface ModalProps
  extends
    PropsWithChildren,
    FlowComponentProps,
    PropsWithClassName,
    SupportedOverlayProps {
  /** The size of the modal. @default "s" */
  size?: "s" | "m" | "l";
  /** Whether the modal should be displayed as an off canvas. */
  offCanvas?: boolean;
  /**
   * Whether the off canvas should be displayed on the right or left side of the
   * screen. @default "right"
   */
  offCanvasOrientation?: "left" | "right";
  /** An overlay controller to control the modal state. */
  controller?: OverlayController;
  /**
   * Accepts "actionConfirm" to use the modal as a confirmation modal for an
   * action.
   */
  slot?: string;
  /** Whether the modal can be closed by clicking outside of it. */
  isDismissable?: boolean;
  /** Whether the close button should be visible */
  showCloseButton?: boolean;
  /**
   * Whether closing the modal must be confirmed – use it to protect unsaved
   * changes. `false` does not switch off the confirmation of a dirty `Form`
   * inside the modal; set `confirmModalCloseOnUnsavedChanges={false}` on the
   * `Form` for that.
   */
  confirmOnClose?: boolean;
}

const TitleRegistration: FC<{
  onMountChange: (isMounted: boolean, isStandIn: boolean) => void;
}> = (props) => {
  const { onMountChange } = props;
  const isStandIn = useContext(modalStandInTitleContext);
  useLayoutEffect(() => {
    onMountChange(true, isStandIn);
    return () => onMountChange(false, isStandIn);
  }, [onMountChange, isStandIn]);
  return null;
};

export const Modal = flowComponent("Modal", (props) => {
  const {
    size = "s",
    offCanvas,
    controller,
    children,
    ref,
    className,
    offCanvasOrientation = "right",
    showCloseButton,
    ...overlayProps
  } = props;

  const stringFormatter = useLocalizedStringFormatter(locales, "Modal");

  // The controller `Overlay` will use, if it exists yet: from props or from a
  // trigger. Without one (a standalone Modal) `Overlay` creates its own, and
  // the keyboard is tracked whether the modal is open or not.
  const controllerFromContext = useOverlayContext().byType.Modal;
  const knownController = controller ?? controllerFromContext;
  const isOpenFromController = useSelector(
    () => knownController?.isOpen ?? true,
    [knownController],
  );
  const isOpen = overlayProps.isOpen ?? isOpenFromController;

  // On mobile the header/footer are docked (sticky) while at rest, but flow
  // normally while the on-screen keyboard is open so the content gets the full
  // available space (see Modal.module.scss). #2423
  const keyboardVisible = useVirtualKeyboardVisible(isOpen);

  const rootClassName = clsx(
    offCanvas ? styles.offCanvas : styles.modal,
    styles[`size-${size}`],
    offCanvasOrientation === "left" && styles["left"],
    keyboardVisible && styles.keyboardVisible,
    className,
  );

  const headingTitleId = useId();
  const illustratedMessageHeadingId = useId();
  const [hasOwnTitle, setHasOwnTitle] = useState(false);
  const [hasStandInTitle, setHasStandInTitle] = useState(false);
  const hasTitle = hasOwnTitle || hasStandInTitle;
  const onTitleMountChange = useCallback(
    (isMounted: boolean, isStandIn: boolean) =>
      (isStandIn ? setHasStandInTitle : setHasOwnTitle)(isMounted),
    [],
  );
  const titleContextValue = useMemo(() => ({ hasOwnTitle }), [hasOwnTitle]);

  const closeButtonClassName = clsx(
    styles.closeButton,
    showCloseButton === true && styles.alwaysVisible,
    showCloseButton === false && styles.alwaysHidden,
  );

  const header = (children: ReactNode) => (
    <>
      <DivView id={headingTitleId} className={styles.headerTitle}>
        {children}
      </DivView>
      <TitleRegistration onMountChange={onTitleMountChange} />
      <ClearPropsContext>
        <ClearPropsContextView>
          <Action closeModal={{ bypassConfirmation: true }}>
            <ButtonView
              variant="plain"
              color="secondary"
              aria-label={stringFormatter.format("close")}
              className={closeButtonClassName}
            >
              <IconClose />
            </ButtonView>
          </Action>
        </ClearPropsContextView>
      </ClearPropsContext>
    </>
  );

  const nestedHeadingLevel = 3;

  const illustratedMessageProps: PropsContext = {
    IllustratedMessage: { Heading: { id: illustratedMessageHeadingId } },
  };

  const nestedHeadingProps: PropsContext = {
    Heading: { level: nestedHeadingLevel },
    Section: {
      Header: { Heading: { level: nestedHeadingLevel } },
      Heading: { level: nestedHeadingLevel },
      hideSeparator: true,
    },
    Header: { Heading: { level: nestedHeadingLevel } },
  };

  const propsContext: PropsContext = {
    ...illustratedMessageProps,
    Content: {
      ...nestedHeadingProps,
      ...illustratedMessageProps,
      className: styles.content,
    },
    ColumnLayout: {
      ...nestedHeadingProps,
      l: [2, 1],
      m: [1],
      className: styles.columnLayout,
      AccentBox: { className: styles.accentBox, backgroundColor: "neutral" },
      wrapWith: <ClearPropsContext />,
    },
    Heading: {
      className: styles.header,
      level: 2,
      children: dynamic((props) => header(props.children)),
    },
    ActionGroup: {
      className: styles.actionGroup,
      spacing: "m",
      Action: {
        closeModal: dynamic((props) => {
          if (props.closeModal === undefined) {
            return;
          }
          if (props.closeModal === true) {
            return { bypassConfirmation: true };
          }
          return {
            bypassConfirmation: true,
            ...props.closeModal,
          };
        }),
        closeOverlay: dynamic((props) => {
          const { closeOverlay } = props;
          if (closeOverlay === undefined || closeOverlay === false) {
            return closeOverlay;
          }
          // `true` keeps its "the nearest overlay" meaning by leaving `overlay`
          // unset – the options object means the same thing.
          if (closeOverlay === true) {
            return { bypassConfirmation: true };
          }
          if (
            closeOverlay instanceof OverlayController ||
            typeof closeOverlay === "string"
          ) {
            return {
              bypassConfirmation: true,
              overlay: closeOverlay,
            };
          }
          return {
            bypassConfirmation: true,
            ...closeOverlay,
          };
        }),
      },
    },
  };

  return (
    <Overlay
      className={rootClassName}
      controller={controller}
      ref={ref}
      aria-labelledby={hasTitle ? headingTitleId : illustratedMessageHeadingId}
      {...overlayProps}
    >
      <PropsContextProvider props={propsContext}>
        <modalTitleContext.Provider value={titleContextValue}>
          <Wrap if={offCanvas}>
            <Suspense fallback={<OffCanvasSuspenseFallback />}>
              {children}
            </Suspense>
          </Wrap>
        </modalTitleContext.Provider>
      </PropsContextProvider>
      <ConfirmUnsavedChangesModal />
    </Overlay>
  );
});

export default Modal;
