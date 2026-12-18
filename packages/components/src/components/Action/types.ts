import type { PropsWithChildren } from "react";
import type { OverlayController } from "@/lib/controller";
import type { ActionModel } from "@/components/Action/models/ActionModel";
import type { FlowComponentName } from "@/components/propTypes";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import type {
  CloseModalOptions,
  CloseOverlayOptions,
} from "@/lib/controller/overlay/OverlayController";

export type ActionFn = (...args: unknown[]) => unknown;

export interface ActionProps extends PropsWithChildren, FlowComponentProps {
  /**
   * The function executed when the action is triggered. Returning a promise
   * puts the action into its pending and feedback states automatically.
   */
  onAction?: ActionFn;
  /**
   * An existing action model to use instead of creating a new one. Lets several
   * components share one action state.
   */
  actionModel?: ActionModel;
  /**
   * The overlay to close when the action is triggered. `true` closes the
   * nearest enclosing overlay, whichever component it is — a name still wins,
   * so `closeOverlay="Modal"` inside a `Popover` closes the outer modal.
   *
   * There is no `openOverlay={true}` counterpart: the nearest overlay is the
   * one this action renders inside, so it is open by definition.
   */
  closeOverlay?:
    boolean | FlowComponentName | OverlayController | CloseOverlayOptions;
  /** The overlay to open when the action is triggered. */
  openOverlay?: FlowComponentName | OverlayController;
  /** The overlay to open or close when the action is triggered. */
  toggleOverlay?: FlowComponentName | OverlayController;
  /** Whether the surrounding modal is closed when the action is triggered. */
  closeModal?: boolean | CloseModalOptions;
  /** Whether the surrounding modal is opened when the action is triggered. */
  openModal?: boolean;
  /**
   * Whether the surrounding modal is opened or closed when the action is
   * triggered.
   */
  toggleModal?: boolean;
  /**
   * Moves the surrounding `Wizard` to its next step, or back to the previous
   * one. An action with `previous` is not rendered while there is nothing to
   * return to, and gives its `Button` the look of a secondary action.
   */
  wizard?: "next" | "previous";
  /**
   * Stops the execution here: parent actions are not executed.
   *
   * @default false
   */
  break?: boolean;
  /**
   * The number of parent actions skipped when the action is triggered. `true`
   * skips one.
   *
   * @default false
   */
  skip?: number | boolean;
  /**
   * Whether success feedback is shown after the action succeeded. Asynchronous
   * actions show feedback by default; set `false` to suppress it.
   */
  showFeedback?: boolean;
}
