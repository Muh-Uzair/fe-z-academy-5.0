import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false during server render and hydration, true afterwards.
export function useIsMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
