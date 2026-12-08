import { type FC, type PropsWithChildren, useId } from "react";
import { type PropsContext } from "@/lib/propsContext";
import formFieldStyles from "@/components/FormField/FormField.module.scss";
import {
  type FieldErrorViewProps,
  useFieldError,
} from "@/lib/hooks/useFieldError";
import clsx, { type ClassValue } from "clsx";
import type { FlowComponentName } from "@/components/propTypes";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";
import { isAlphaColor } from "@/lib/types/props";

interface FieldComponentProps {
  className?: ClassValue;
  isRequired?: boolean;
  isDisabled?: boolean;
  "aria-describedby"?: string;
  /** A field's content color reaches its label, description and error. */
  color?: string;
}

export interface UseFieldComponent {
  FieldErrorCaptureContext: FC<PropsWithChildren>;
  FieldErrorView: FC<FieldErrorViewProps>;
  fieldPropsContext: PropsContext;
  /** For the field's outer element. */
  wrapperProps: {
    className: string;
  };
  /**
   * For what assistive technology lands on — the input, or the group of a
   * grouped control. Where the react-aria root forwards `aria-describedby` to
   * its input itself, spread it on the root together with `wrapperProps`.
   * Spread it after `rest`: it already contains the consumer's
   * `aria-describedby`, which `rest` would otherwise put back alone.
   */
  controlProps: {
    "aria-describedby"?: string;
  };
  /** The id of the error while one is rendered, without the consumer's ids. */
  renderedFieldErrorId?: string;
  /**
   * Belongs on the field's root element. In an enabled `SkeletonMode` it makes
   * the field `inert`, and `data-skeleton` turns its control into a surface
   * (`formSkeleton` in `@/styles/mixins/formControl`).
   */
  skeletonProps: {
    inert?: true;
    "data-skeleton"?: true;
  };
}

/** Joins id references, dropping empty ones. @internal */
export const joinIds = (...ids: (string | false | null | undefined)[]) =>
  ids.filter(Boolean).join(" ") || undefined;

export const useFieldComponent = (
  props: FieldComponentProps,
  component: FlowComponentName,
): UseFieldComponent => {
  const fieldErrorId = useId();
  const { FieldErrorView, FieldErrorCaptureContext, renderedFieldErrorId } =
    useFieldError({
      fieldErrorId,
      component,
    });
  const isSkeleton = useSkeletonMode();

  // setting up the props context for all components that
  // are part of a form control
  const color =
    props.color && isAlphaColor(props.color) ? props.color : undefined;

  const fieldPropsContext: PropsContext = {
    Label: {
      className: formFieldStyles.label,
      optional: !props.isRequired,
      isDisabled: !!props.isDisabled,
      ...(color && { color }),
    },
    FieldDescription: {
      className: formFieldStyles.fieldDescription,
      ...(color && { color }),
    },
    ...(color && { AlertText: { color } }),
  };

  return {
    FieldErrorView,
    FieldErrorCaptureContext,
    fieldPropsContext,
    wrapperProps: {
      className: clsx(
        formFieldStyles.formField,
        color && formFieldStyles[color],
      ),
    },
    controlProps: {
      // Reference the error only while it is rendered – an id that points to
      // nothing fails HTML validators and a11y checks.
      "aria-describedby": joinIds(
        renderedFieldErrorId,
        props["aria-describedby"],
      ),
    },
    renderedFieldErrorId,
    skeletonProps: isSkeleton ? { inert: true, "data-skeleton": true } : {},
  } as const;
};
