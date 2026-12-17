/**
 * React-live with server-side rendering, kept in the docs app.
 *
 * Source: react-live 4.1.7 (https://github.com/FormidableLabs/react-live, MIT —
 * see LICENSE) as published in `@mfalkenberg/react-live-ssr@4.1.7`. Upstream
 * transpiles in an effect only, so a server render shows an empty preview.
 *
 * Differences to upstream 4.1.7:
 *
 * - `LiveProvider` transpiles synchronously for the first render (SSR) and caches
 *   the transpiled code, so an unchanged `onChange` does not remount the
 *   preview.
 * - `transform` runs sucrase in production mode: no `__self`/`__source` debug
 *   props from the classic JSX transform.
 * - `withLive` is dropped (unused).
 * - React 19: `tabMode` defaults in the parameter list instead of `defaultProps`.
 */
export { default as LiveEditor } from "./components/Live/LiveEditor";
export { default as LiveError } from "./components/Live/LiveError";
export { default as LivePreview } from "./components/Live/LivePreview";
export { default as LiveProvider } from "./components/Live/LiveProvider";
