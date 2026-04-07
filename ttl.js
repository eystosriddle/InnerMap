export function applyTTLDecay(machineState, {
  ttl = 2 * 60 * 1000,     // 2 минуты
  minConfidence = 0.2     // ниже — считаем unknown
} = {}) {
  const now = Date.now();
  const decayedState = {};

  Object.entries(machineState).forEach(([id, state]) => {
    const age = now - state.lastUpdate;
    const decayFactor = Math.max(0, 1 - age / ttl);

    const busy = state.busyVotes * decayFactor;
    const free = state.freeVotes * decayFactor;
    const total = busy + free;

    decayedState[id] = {
      busyVotes: busy,
      freeVotes: free,
      confidence: total,
      utilization:
        total < minConfidence
          ? "unknown"
          : busy > free
            ? "busy"
            : "free",
      lastUpdate: state.lastUpdate
    };
  });

  return decayedState;
}