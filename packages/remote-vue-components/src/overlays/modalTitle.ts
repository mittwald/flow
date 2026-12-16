import type { InjectionKey, Ref, VNode } from "vue";

/** What a `Modal` tells a heading that may stand in for its missing title. */
export interface ModalTitleContext {
  hasOwnTitle: Readonly<Ref<boolean>>;
  /**
   * The heading as the modal's title: header class, title container, close
   * button.
   */
  asTitle: (heading: VNode) => VNode;
  registerStandInTitle: () => () => void;
}

export const modalTitleKey: InjectionKey<ModalTitleContext> =
  Symbol("modalTitle");
