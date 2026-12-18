import { useWizardContext } from "@/components/Wizard/lib/context";
import { dynamic, PropsContextProvider } from "@/lib/propsContext";
import type { PropsContext } from "@/lib/propsContext";
import useSelector from "@/lib/mobx/useSelector";
import type { FC, PropsWithChildren } from "react";
import actionGroupStyles from "@/components/ActionGroup/ActionGroup.module.scss";
import { styleClassname } from "@/lib/scss/selectors";
import clsx from "clsx";

/**
 * What `<Action wizard="previous">` adds: its button gets the look of a
 * secondary action, and it is not rendered while there is no step to return
 * to.
 */
export const WizardPreviousActionDefaults: FC<PropsWithChildren> = (props) => {
  const { children } = props;
  const controller = useWizardContext()?.controller;
  const canGoBack = useSelector(
    () => controller?.canGoBack ?? false,
    [controller],
  );

  if (!canGoBack) {
    return null;
  }

  const propsContext: PropsContext = {
    Button: {
      color: dynamic((p) => p.color ?? "secondary"),
      variant: dynamic((p) => p.variant ?? "soft"),
      slot: dynamic((p) => p.slot ?? "secondary"),
      /*
       * `ActionGroup` sorts its buttons by a class it derives from their own
       * props, so the slot above would not reach it.
       */
      className: dynamic((p) =>
        clsx(
          styleClassname(actionGroupStyles, p.slot ?? "secondary"),
          p.className,
        ),
      ),
    },
  };

  return (
    <PropsContextProvider props={propsContext}>{children}</PropsContextProvider>
  );
};

export default WizardPreviousActionDefaults;
