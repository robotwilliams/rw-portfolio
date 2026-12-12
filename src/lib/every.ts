// For useSyncExternalStore, when a value only changes with the clock
export const every = (ms: number) => (onChange: () => void) => {
  const timer = setInterval(onChange, ms);
  return () => clearInterval(timer);
};
