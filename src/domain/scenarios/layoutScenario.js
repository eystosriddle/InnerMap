export function simulateLayoutChange({ zonesById, change }) {

  const clone = JSON.parse(JSON.stringify(zonesById));

  if (change.type === "addMachine") {

    const zone = clone[change.zoneId];

    if (zone) {
      zone.capacity = (zone.capacity || 1) + change.count;
    }

  }

  if (change.type === "removeMachine") {

    const zone = clone[change.zoneId];

    if (zone) {
      zone.capacity = Math.max(1, zone.capacity - change.count);
    }

  }

  return clone;
}