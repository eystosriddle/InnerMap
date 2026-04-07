export function createFlowTracker() {

  const trails = [];

  function record(agent) {

    trails.push({
      x: agent.x,
      y: agent.y,
      time: Date.now()
    });

  }

  function getTrails() {

    const now = Date.now();

    return trails.filter(t => now - t.time < 5000);

  }

  return {
    record,
    getTrails
  };

}