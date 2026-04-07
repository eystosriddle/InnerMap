export function analyzeDeadZones(zonesById) {

  const results = [];

  Object.values(zonesById).forEach(zone => {

    const ratio = zone.utilizationRatio ?? 0;

    if (ratio < 0.15 && zone.capacity > 1) {

      results.push({
        zoneId: zone.id,
        utilizationRatio: ratio,
        message: `${zone.id} appears underused (${Math.round(ratio * 100)}% utilization)`
      });

    }

  });

  return results;
}