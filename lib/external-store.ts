const CHANGE_EVENT = 'change';

type TChangeListener = () => void;

type TMediaQuery = {
  matches: boolean;
  addEventListener: (type: typeof CHANGE_EVENT, listener: TChangeListener) => void;
  removeEventListener: (type: typeof CHANGE_EVENT, listener: TChangeListener) => void;
};

type TMatchMedia = (query: string) => TMediaQuery;

type TExternalStore<T> = {
  subscribe: (onChange: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
};

export const subscribeToNothing = () => () => {};

const matchWindowMedia: TMatchMedia = query => window.matchMedia(query);

export const createMediaQueryStore = (
  query: string,
  matchMedia: TMatchMedia = matchWindowMedia,
): TExternalStore<boolean> => ({
  subscribe: onChange => {
    const mediaQuery = matchMedia(query);
    mediaQuery.addEventListener(CHANGE_EVENT, onChange);
    return () => mediaQuery.removeEventListener(CHANGE_EVENT, onChange);
  },
  getSnapshot: () => matchMedia(query).matches,
  getServerSnapshot: () => false,
});
