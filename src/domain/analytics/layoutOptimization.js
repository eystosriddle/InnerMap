export function optimizeLayout({ zonesById }) {

  const suggestions = [];

  const congestedZones = [];
  const underusedZones = [];

  Object.values(zonesById).forEach(zone => {

    const ratio = zone.utilizationRatio ?? 0;

    if (ratio > 0.8) {
      congestedZones.push(zone);
    }

    if (ratio < 0.2 && zone.capacity > 1) {
      underusedZones.push(zone);
    }

  });

  congestedZones.forEach(congested => {

    if (underusedZones.length === 0) return;

    const target = underusedZones[0];

    suggestions.push({
      type: "layout",
      zoneFrom: congested.id,
      zoneTo: target.id,
      message: `Consider relocating one machine from ${congested.id} to ${target.id}`
    });

  });

  return suggestions;

}