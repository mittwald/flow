import type { PropsWithChildren } from "react";
import styles from "./AlertBadge.module.scss";
import clsx from "clsx";
import { AlertIcon } from "@/components/AlertIcon";
import { Text } from "@/components/Text";
import type { PropsWithStatus, PropsWithClassName } from "@/lib/types/props";
import type { FlowComponentProps } from "@/lib/componentFactory/flowComponent";
import { flowComponent } from "@/lib/componentFactory/flowComponent";
import type { PressEvent } from "@react-types/shared";
import { Button } from "@/components/Button";
import ClearPropsContext from "@/lib/propsContext/components/ClearPropsContext";
import {
  SkeletonModeReset,
  useSkeletonMode,
} from "@/components/SkeletonMode/skeletonModeContext";

export interface AlertBadgeProps
  extends
    PropsWithChildren,
    PropsWithStatus,
    FlowComponentProps<HTMLSpanElement>,
    PropsWithClassName {
  /** Handler that is called when the badge is pressed. */
  onPress?: (e: PressEvent) => void;
}

/** @flr-generate all */
export const AlertBadge = flowComponent("AlertBadge", (props) => {
  const { children, className, status = "info", ref, onPress, ...rest } = props;

  const isSkeleton = useSkeletonMode();

  const rootClassName = clsx(
    styles.alertBadge,
    styles[status],
    isSkeleton && styles.skeleton,
    className,
  );

  const content = (
    <>
      <AlertIcon size="s" status={status} />
      <Text className={styles.text}>{children}</Text>
    </>
  );

  return (
    <span
      className={rootClassName}
      {...rest}
      ref={ref}
      inert={isSkeleton || undefined}
    >
      <SkeletonModeReset>
        {!onPress && <span className={styles.content}>{content}</span>}
        {onPress && (
          <Button unstyled className={styles.button} onPress={onPress}>
            {/* Keeps the Button's icon and text styles off the badge content */}
            <ClearPropsContext>{content}</ClearPropsContext>
          </Button>
        )}
      </SkeletonModeReset>
    </span>
  );
});

export default AlertBadge;
