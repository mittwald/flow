import { useRemoteReceived } from "./hooks/remote-received";
import { renderRemoteNode } from "./node";
import type { RemoteNodeRenderOptions } from "./types";

export interface RemoteRootRendererProps extends RemoteNodeRenderOptions {}

/**
 * A component that can be used to render a tree of UI elements from a remote
 * environment.
 */
export function RemoteRootRenderer(props: RemoteRootRendererProps) {
  const { receiver } = props;
  const { children } = useRemoteReceived(receiver.root, receiver)!;
  return <>{children.map((child) => renderRemoteNode(child, props))}</>;
}
