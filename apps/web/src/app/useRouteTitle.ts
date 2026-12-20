import { useEffect } from 'react';
import { useMatches } from 'react-router';

const APP_NAME = 'Spartan Hangout';

/** What a route may declare in its `handle` (see router.tsx). */
export interface RouteHandle {
  /** Short page name for the browser tab and screen readers, e.g. "My plans". */
  title?: string;
}

/**
 * Gives every screen its own document title (WCAG 2.4.2, roadmap task 141), so screen readers
 * announce where a link led and browser tabs and history are distinguishable.
 */
export function useRouteTitle() {
  const title = useMatches()
    .map((match) => (match.handle as RouteHandle | undefined)?.title)
    .findLast(Boolean);

  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [title]);
}
