export function buildZoneInsights({ zonesById }) {
  return Object.entries(zonesById).map(([zoneId, zone]) => {
    let risk = "low";

    if (zone.status === "congested") risk = "high";
    else if (zone.status === "busy") risk = "medium";

    return {
      zoneId,
      status: zone.status,
      load: zone.load,
      capacity: zone.machineCount || 1, 
      utilizationRatio: zone.load,
      risk,
      insights: [
        zone.status === "congested" ? "Zone is frequently overloaded" : null,
        zone.utilizationRatio > 1 ? "Demand exceeds capacity" : null
      ].filter(Boolean)
    };
  });
}