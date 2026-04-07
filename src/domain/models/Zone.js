export function calculateZoneLoad({ machines, zones }) {
  const zonesById = {};

  zones.forEach(zone => {
    const zoneMachines = machines.filter(
      m => m.zoneId === zone.id
    );

    let load = 0;
    let reliable = 0;

    zoneMachines.forEach(m => {
      if (m.utilization === "busy") load += 1;
      if (m.utilization !== "unknown") reliable += 1;
    });

    const capacity = zone.capacity || zoneMachines.length || 1;
    const loadRatio = load / capacity;

    let status = "free";
    if (loadRatio > 0.8) status = "congested";
    else if (loadRatio > 0.4) status = "busy";

    zonesById[zone.id] = {
      zoneId: zone.id,
      status,
      load: Number(loadRatio.toFixed(2)),
      machines: zoneMachines.length,
      reliableMachines: reliable
    };
  });

  return zonesById;
}