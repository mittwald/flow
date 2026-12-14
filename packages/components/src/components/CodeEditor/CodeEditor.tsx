import type { ReactCodeMirrorProps, Statistics } from "@uiw/react-codemirror";
import CodeMirror, { EditorView } from "@uiw/react-codemirror";
import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  flowComponent,
  type FlowComponentProps,
} from "@/lib/componentFactory/flowComponent";
import { useControlledHostValueProps } from "@/lib/remote/useControlledHostValueProps";
import { joinIds, useFieldComponent } from "@/lib/hooks/useFieldComponent";
import formFieldStyles from "@/components/FormField/FormField.module.scss";
import { type PropsContext, PropsContextProvider } from "@/lib/propsContext";
import clsx from "clsx";
import styles from "./CodeEditor.module.scss";
import { type CodeEditorLanguage } from "@/components/CodeEditor/languages";
import { useMakeFocusable } from "@/lib/hooks/dom/useMakeFocusable";
import { useObjectRef } from "react-aria";
import { defaultLightTheme } from "@/components/CodeEditor/themes/defaultEditorTheme";
import {
  type CodeEditorSetup,
  useCodeEditorExtensions,
} from "@/components/CodeEditor/hooks/useCodeEditorExtensions";
import { CopyButton } from "@/components/CopyButton";
import { UiComponentTunnelExit } from "@/components/UiComponentTunnel/UiComponentTunnelExit";
import { useSkeletonMode } from "@/components/SkeletonMode/skeletonModeContext";
import { getCspNonce } from "@/lib/dom/getCspNonce";
import { useLintIcons } from "@/components/CodeEditor/hooks/useLintIcons";

/*
 * CodeMirror injects its base styles as a `<style>` element. A CSP without
 * `'unsafe-inline'` blocks it unless it carries the page's nonce – the editor
 * then loses its layout, e.g. the selection layer grows it while text is
 * selected.
 */
const cspNonceExtensions = () => {
  const nonce = getCspNonce();
  return nonce ? [EditorView.cspNonce.of(nonce)] : [];
};

export interface CodeEditorProps
  extends
    Omit<ReactCodeMirrorProps, "theme" | "lang" | "basicSetup" | "readOnly">,
    CodeEditorSetup,
    FlowComponentProps {
  /** The initial code of an uncontrolled editor. */
  defaultValue?: string;
  /**
   * Whether the code can be read but not edited.
   *
   * @default false
   */
  isReadOnly?: boolean;
  /**
   * Whether the editor is disabled. The code can neither be edited, focused nor
   * copied.
   *
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Whether the editor is displayed as invalid.
   *
   * @default false
   */
  isInvalid?: boolean;
  /** The elements class name. */
  className?: string;
  /**
   * The language the code is highlighted as. A language the editor does not
   * know is shown as plain text.
   */
  language?: CodeEditorLanguage | (string & {});
  /**
   * Whether a button to copy the code to the clipboard is shown.
   *
   * @default true
   */
  copyable?: boolean;
  /**
   * Whether the field must be filled in. Only marks the editor as required for
   * assistive technology — the editor does not validate itself.
   *
   * @default false
   */
  isRequired?: boolean;
  /**
   * @internal Set by `<Field />` on every form field. The editor has no
   * react-aria validation to forward it to and drops it.
   */
  validationBehavior?: unknown;
}

/**
 * @flr-generate all
 * @flowStatus new
 */
export const CodeEditor = flowComponent(
  "CodeEditor",
  (props) => {
    const {
      ref,
      children,
      className,
      language,
      extensions,
      isReadOnly,
      isDisabled,
      isInvalid,
      isRequired,
      validationBehavior: _ignoredValidationBehavior,
      value,
      onChange,
      onStatistics,
      showLineNumbers = true,
      showCodeFolding = true,
      showCodeIndentationMakers = true,
      showLinterMarkers = true,
      showActiveLineMarker = true,
      copyable = true,
      editable = true,
      height,
      minHeight,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...rest
    } = useControlledHostValueProps(props, "");

    const {
      FieldErrorView,
      FieldErrorCaptureContext,
      controlProps,
      fieldPropsContext,
    } = useFieldComponent(props, "CodeEditor");

    // No content-color class: the editor keeps its surface for the highlighting.
    const rootClassName = clsx(
      formFieldStyles.formField,
      styles.codeEditor,
      className,
    );

    const labelId = useId();
    const descriptionId = useId();

    /**
     * Both are optional. Their refs tell whether they are rendered, so the
     * editor never references an element that does not exist – a dangling id
     * fails HTML validators and a11y checks. The callbacks are stable: a new
     * one per render would detach and re-attach on every render.
     */
    const [hasLabel, setHasLabel] = useState(false);
    const [hasDescription, setHasDescription] = useState(false);
    const labelRef = useCallback((element: Element | null) => {
      setHasLabel(!!element);
    }, []);
    const descriptionRef = useCallback((element: Element | null) => {
      setHasDescription(!!element);
    }, []);

    /**
     * The label and the field description are declared as children of the code
     * editor, but must be rendered outside of the editor itself. They are
     * tunneled out of the editor – just like the field error. Their ids are the
     * ones the editor references.
     */
    const propsContext: PropsContext = {
      ...fieldPropsContext,
      Label: {
        ...fieldPropsContext.Label,
        id: labelId,
        ref: labelRef,
        tunnel: { id: "label", component: "CodeEditor" },
      },
      FieldDescription: {
        ...fieldPropsContext.FieldDescription,
        id: descriptionId,
        ref: descriptionRef,
        tunnel: { id: "fieldDescription", component: "CodeEditor" },
      },
    };

    const enabledExtensions = useCodeEditorExtensions(language, extensions, {
      showLineNumbers: showLineNumbers,
      showCodeIndentationMakers: showCodeIndentationMakers,
      showCodeFolding: showCodeFolding,
      showLinterMarkers: showLinterMarkers,
    });

    /**
     * The editable element of CodeMirror is the `.cm-content` element – not the
     * root element the props are applied to. Its ARIA attributes are set
     * through the content attributes facet.
     *
     * Without a label, an `aria-label` names the editor instead.
     */
    const labelledBy = joinIds(ariaLabelledBy, hasLabel && labelId);
    const describedBy = joinIds(
      hasDescription && descriptionId,
      controlProps["aria-describedby"],
    );

    /**
     * CodeMirror reconfigures the editor whenever `extensions`, `basicSetup` or
     * `onChange` is a new object. All three are stable, so a render with
     * unchanged props leaves the editor as it is.
     */
    const allExtensions = useMemo(
      () => [
        ...enabledExtensions,
        ...cspNonceExtensions(),
        EditorView.contentAttributes.of({
          ...(labelledBy ? { "aria-labelledby": labelledBy } : {}),
          ...(ariaLabel ? { "aria-label": ariaLabel } : {}),
          ...(describedBy ? { "aria-describedby": describedBy } : {}),
          ...(isRequired ? { "aria-required": "true" } : {}),
          ...(isInvalid ? { "aria-invalid": "true" } : {}),
          ...(isDisabled ? { "aria-disabled": "true" } : {}),
        }),
      ],
      [
        enabledExtensions,
        labelledBy,
        ariaLabel,
        describedBy,
        isRequired,
        isInvalid,
        isDisabled,
      ],
    );

    /*
     * A new `onChange` on every render would reconfigure the editor as well.
     * CodeMirror's update listener captures `onStatistics` along with it, so both
     * call the latest handler through a ref.
     */
    const handlersRef = useRef({ onChange, onStatistics });
    useLayoutEffect(() => {
      handlersRef.current = { onChange, onStatistics };
    });
    const stableOnChange = useCallback(
      (value: string) => handlersRef.current.onChange(value),
      [],
    );
    const stableOnStatistics = useCallback(
      (statistics: Statistics) =>
        handlersRef.current.onStatistics?.(statistics),
      [],
    );

    const isEditable = editable && !isDisabled;
    const highlightActiveLine = showActiveLineMarker && !isDisabled;
    const basicSetup = useMemo(
      () => ({
        highlightActiveLine,
        highlightActiveLineGutter: highlightActiveLine,
        autocompletion: false,
        lineNumbers: false,
        foldGutter: false,
        highlightSelectionMatches: false,
        bracketMatching: isEditable,
      }),
      [highlightActiveLine, isEditable],
    );

    const localRef = useObjectRef(ref);

    useMakeFocusable(localRef);

    const isSkeleton = useSkeletonMode();
    const lintIcons = useLintIcons();

    /* No CodeMirror: one surface, as high as the code in the editor's line
     height. The children still render, so a label or a field description
     tunnels out and follows its own skeleton rule. */
    const skeleton = (
      <div
        className={clsx(
          styles.codeMirror,
          isReadOnly && styles.readonly,
          styles.skeleton,
        )}
      >
        <div
          className={styles.skeletonLines}
          style={{ height: height ?? minHeight }}
        >
          {(value ?? "").split("\n").map((line, index) => (
            <div key={index}>{line || " "}</div>
          ))}
        </div>
        {children}
      </div>
    );

    const editor = (
      <CodeMirror
        {...rest}
        value={value}
        onChange={stableOnChange}
        onStatistics={stableOnStatistics}
        basicSetup={basicSetup}
        theme={defaultLightTheme}
        data-invalid={isInvalid || undefined}
        data-disabled={isDisabled || undefined}
        readOnly={isReadOnly || isDisabled}
        editable={isEditable}
        className={clsx(styles.codeMirror, isReadOnly && styles.readonly)}
        ref={(codeMirrorRef) => {
          if (codeMirrorRef?.editor) {
            localRef.current = codeMirrorRef.editor;
          }
        }}
        extensions={allExtensions}
        height={height ?? minHeight}
      >
        {copyable && (
          <CopyButton
            className={styles.copyButton}
            size="s"
            variant="soft"
            text={value}
            isDisabled={isDisabled}
          />
        )}
        {children}
      </CodeMirror>
    );

    return (
      <div
        className={rootClassName}
        data-disabled={isDisabled || undefined}
        inert={isSkeleton || undefined}
      >
        {lintIcons}
        <PropsContextProvider props={propsContext}>
          <UiComponentTunnelExit id="label" component="CodeEditor" />
          <FieldErrorCaptureContext>
            {isSkeleton ? skeleton : editor}
          </FieldErrorCaptureContext>
          <UiComponentTunnelExit id="fieldDescription" component="CodeEditor" />
          <FieldErrorView />
        </PropsContextProvider>
      </div>
    );
  },
  { inheritContentColor: true },
);

export default CodeEditor;
