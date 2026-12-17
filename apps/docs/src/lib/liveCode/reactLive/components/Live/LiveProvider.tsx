import type { ComponentType, PropsWithChildren } from "react";
import { useEffect, useState, useRef } from "react";
import LiveContext from "./LiveContext";
import { generateElement, renderElementAsync } from "../../utils/transpile";
import type { themes } from "prism-react-renderer";

interface ProviderState {
  element?: ComponentType | null;
  error?: string;
}

interface Props {
  code?: string;
  disabled?: boolean;
  enableTypeScript?: boolean;
  language?: string;
  noInline?: boolean;
  skipInitialRender?: boolean;
  scope?: Record<string, unknown>;
  theme?: typeof themes.nightOwl;
  transformCode?(code: string): string;
}

function LiveProvider({
  children,
  code = "",
  language = "tsx",
  theme,
  enableTypeScript = true,
  disabled = false,
  scope,
  transformCode,
  noInline = false,
  skipInitialRender = false,
}: PropsWithChildren<Props>) {
  // avoid to render code twice when rendered initially (ssr)
  const cache = useRef("initial");

  // ssr render the code in sync
  const [state, setState] = useState<ProviderState>(() => transpileSync(code));

  function transpileSync(code: string) {
    const returnObject: ProviderState = {
      element: undefined,
      error: undefined,
    };

    if (!skipInitialRender) {
      const renderElement = (element: ComponentType) => {
        return (returnObject.element = element);
      };
      const errorCallback = (error: unknown) => {
        return (returnObject.error = String(error));
      };

      try {
        const transformResult = transformCode ? transformCode(code) : code;

        // Transpilation arguments
        const input = {
          code: transformResult,
          scope,
          enableTypeScript,
        };

        if (noInline) {
          renderElementAsync(input, renderElement, errorCallback);
        } else {
          renderElement(generateElement(input, errorCallback));
        }

        cache.current = code;
      } catch (e) {
        errorCallback(e);
      }
    }

    return returnObject;
  }

  async function transpileAsync(newCode: string) {
    // Keep the last transpiled code instead of consuming the entry. A
    // LiveEditor calls onChange once on mount with the code unchanged, and
    // without this that call transpiles again. A fresh transpile is a new
    // component function, so React unmounts the preview and mounts a new one —
    // restarting anything that animates on mount. A real edit still differs
    // from the cache and transpiles.
    // Only the code is compared: a new scope, noInline or transformCode with
    // unchanged code no longer transpiles again. Safe because LiveCodeEditor
    // memoizes scope on the code and keeps transformCode stable.
    if (cache.current === newCode) {
      return Promise.resolve();
    }
    cache.current = newCode;

    const errorCallback = (error: Error) => {
      setState({ error: error.toString(), element: undefined });
    };

    // - transformCode may be synchronous or asynchronous.
    // - transformCode may throw an exception or return a rejected promise, e.g.
    //   if newCode is invalid and cannot be transformed.
    // - Not using async-await to since it requires targeting ES 2017 or
    //   importing regenerator-runtime... in the next major version of
    //   react-live, should target ES 2017+
    try {
      const transformResult = transformCode ? transformCode(newCode) : newCode;
      try {
        const transformedCode = await Promise.resolve(transformResult);
        const renderElement = (element: ComponentType) =>
          setState({ error: undefined, element });

        if (typeof transformedCode !== "string") {
          throw new Error("Code failed to transform");
        }

        // Transpilation arguments
        const input = {
          code: transformedCode,
          scope,
          enableTypeScript,
        };

        if (noInline) {
          setState({ error: undefined, element: null }); // Reset output for async (no inline) evaluation
          renderElementAsync(input, renderElement, errorCallback);
        } else {
          renderElement(generateElement(input, errorCallback));
        }
      } catch (error) {
        return errorCallback(error as Error);
      }
    } catch (e) {
      errorCallback(e as Error);
      return Promise.resolve();
    }
  }

  const onError = (error: Error) => setState({ error: error.toString() });

  useEffect(() => {
    transpileAsync(code).catch(onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- transpile on input changes only; transpileAsync is new each render
  }, [code, scope, noInline, transformCode]);

  const onChange = (newCode: string) => {
    transpileAsync(newCode).catch(onError);
  };

  return (
    <LiveContext.Provider
      value={{
        ...state,
        code,
        language,
        theme,
        disabled,
        onError,
        onChange,
      }}
    >
      {children}
    </LiveContext.Provider>
  );
}

export default LiveProvider;
