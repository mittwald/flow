import { createContext } from "react";

/** Inside a modal: whether it has a heading of its own. */
export const modalTitleContext = createContext<
  { hasOwnTitle: boolean } | undefined
>(undefined);

/** Set by a heading that stands in for a missing modal title. */
export const modalStandInTitleContext = createContext(false);
