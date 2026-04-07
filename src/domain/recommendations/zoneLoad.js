export function calculateZoneLoad({ machines, zones }) {
  const zonesById = {};

  zones.forEach(zone => {
    const zoneMachines = machines.filter(m => m.zoneId === zone.id);

    let load = 0;
    let reliable = 0;

    zoneMachines.forEach(m => {
      if (m.utilization === "busy") load += 1;
      if (m.utilization !== "unknown") reliable += 1;
    });

    const effectiveCapacity = zoneMachines.length || 1;
    const loadRatio = load / effectiveCapacity;

    let status = "free";
    if (loadRatio >= 0.7) status = "congested";
    else if (loadRatio >= 0.4) status = "busy";

    zonesById[zone.id] = {
      zoneId: zone.id,
      id: zone.id,
      status,
      load: Number(loadRatio.toFixed(2)),
      machines: zoneMachines,
      machineCount: zoneMachines.length,
      reliableMachines: reliable
    };
  });

  return zonesById; 
}