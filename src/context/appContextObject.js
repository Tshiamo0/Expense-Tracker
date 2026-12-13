import { createContext } from 'react';

/**
 * Kept in its own module so the context object keeps a stable identity when
 * AppContext.jsx is hot-reloaded during development.
 */
export const AppContext = createContext(null);
