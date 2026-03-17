export type InputBurstItem = {
  targetKey: string;
  value: string;
};

export function mergeInputBurst(events: InputBurstItem[]) {
  if (events.length === 0) {
    return null;
  }

  const first = events[0];
  const last = events[events.length - 1];

  if (!events.every((item) => item.targetKey === first.targetKey)) {
    return null;
  }

  return {
    targetKey: first.targetKey,
    rawValue: last.value,
  };
}
