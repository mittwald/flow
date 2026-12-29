export {
  RemoteElement,
  createRemoteElement,
  type RemoteElementConstructor,
  type RemotePropertiesFromElementConstructor,
  type RemoteMethodsFromElementConstructor,
  type RemoteSlotsFromElementConstructor,
  type RemoteEventListenersFromElementConstructor,
  type RemoteElementCreatorOptions,
} from "./elements/RemoteElement";
export { RemoteFragmentElement } from "./elements/RemoteFragmentElement";
export { RemoteRootElement } from "./elements/RemoteRootElement";
export { RemoteReceiverElement } from "./elements/RemoteReceiverElement";
export type {
  RemoteElementPropertyType,
  RemoteElementPropertyDefinition,
  RemoteElementPropertiesDefinition,
  RemoteElementAttributeDefinition,
  RemoteElementEventListenerDefinition,
  RemoteElementEventListenersDefinition,
  RemoteElementSlotDefinition,
  RemoteElementSlotsDefinition,
} from "./elements/types";

export { RemoteEvent } from "./elements/RemoteEvent";
export { RemoteMutationObserver } from "./elements/RemoteMutationObserver";

export {
  connectRemoteNode,
  disconnectRemoteNode,
  serializeRemoteNode,
  updateRemoteElementProperty,
  updateRemoteElementAttribute,
  updateRemoteElementEventListener,
  callRemoteElementMethod,
} from "./elements/internals";

export { remoteSlots } from "./elements/decorators/remote-slots";
export { remoteProperties } from "./elements/decorators/remote-properties";
export { remoteProperty } from "./elements/decorators/remote-property";
export { customElement } from "./elements/decorators/custom-element";

export { BooleanOrString } from "./elements/property-types/BooleanOrString";

export type { RemoteConnection } from "./types";

export { BatchingRemoteConnection } from "./elements/connection";
