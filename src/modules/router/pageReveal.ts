import { createContext } from "preact";

/** True when page-level reveal animations may start (after any route fade-in). */
export const PageRevealContext = createContext(true);
