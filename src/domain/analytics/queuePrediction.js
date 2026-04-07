export function predictQueues({ zonesById }) {

  const queues = [];

  Object.values(zonesById).forEach(zone => {

    const capacity = zone.capacity || 1;
    const load = zone.load || 0;

    const ratio = load / capacity;

    let risk = "low";

    if (ratio > 0.9) risk = "high";
    else if (ratio > 0.6) risk = "medium";

    queues.push({
      zoneId: zone.zoneId,
      queueRisk: risk,
      load,
      capacity
    });

  });

  return queues;

}