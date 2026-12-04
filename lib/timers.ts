export type TTimer = ReturnType<typeof setTimeout>;

export const clearTimers = (timers: TTimer[]) => {
  timers.splice(0).forEach(clearTimeout);
};
