export * from "./auto-generated";

/*
 * Flow's icon set, as Vue components. Generated from the same `icons.yaml` the
 * React sets come from — see this package's AGENTS.md.
 */
export * from "./icons";

/*
 * The Vue rebuilds of Flow's React-only surface (`flr-universal`). Those are
 * React compositions over remote elements rather than remote elements
 * themselves, so they cannot be generated — see this package's AGENTS.md.
 */
export * from "./components/Action";
export * from "./components/ActionBatch";
export * from "./components/BrowserOnly";
export * from "./components/CountryOptions";
export * from "./components/DeprecationWarningProvider";
export * from "./components/Form";
export * from "./components/LoadingIndicator";
/*
 * Flow's `List`, rebuilt here for the same reason as the overlays: it is a
 * React composition, not a remote element. Its rules come from
 * `@mittwald/flow-components-base` and are the same objects React runs on.
 */
export * from "./list";
export * from "./components/NotificationProvider";
export * from "./components/RemoteRoot";
export * from "./components/SettingsProvider";
export * from "./components/Wrap";
export * from "./overlays/LightBox";
export * from "./overlays/Modal";
export * from "./overlays/Popover";
export * from "./overlays/triggers";
/*
 * Flow's `Wizard`, rebuilt like the overlays. Its step logic is `WizardState`
 * from `@mittwald/flow-components-base`, the one React's wizard runs on.
 */
export * from "./wizard";
export {
  createOverlayController,
  injectOverlayController,
  useModalController,
  useOverlayController,
  type OverlayController,
  type CreateOverlayControllerOptions,
  type OverlayCloseOptions,
  type UseOverlayControllerOptions,
} from "./overlays/overlayController";

export { useIsMounted } from "./composables/useIsMounted";
export { useOnChange } from "./composables/useOnChange";
export {
  useLanguage,
  useRemoteConnection,
  type RemoteContext,
} from "./composables/remoteContext";
export {
  createFlowRemoteComponent,
  type CreateFlowRemoteComponentOptions,
} from "./lib/createFlowRemoteComponent";
export type {
  FlowRemoteVueComponent,
  RemoteVueProps,
  RemoteVueSlots,
} from "./lib/types";
export { communicationVersion, packageVersion } from "./version";
