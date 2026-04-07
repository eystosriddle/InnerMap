export function detectZoneCongestion({ machines, zones }) {
  const zonesById = {};

  zones.forEach(z => {
    zonesById[z.id] = {
      id: z.id,
      capacity: z.capacity || 6,
      load: 3,
      utilizationRatio: 0.5,
      status: "free"
    };
  });

  machines.forEach(m => {
    if (m.utilization === "busy" && zonesById[m.zoneId]) {
      zonesById[m.zoneId].load++;
    }
  });

  Object.values(zonesById).forEach(z => {
    if (z.load >= z.capacity) z.status = "congested";
    else if (z.load >= z.capacity * 0.6) z.status = "busy";
  });

  return zonesById;
}

const zone = congestedZones[machine.zoneId];

if (zone) {
  if (zone.status === "free") {
    score += 20;
    reasons.push("low_congestion");
  }

  if (zone.status === "busy") {
    score -= 30;
    reasons.push("zone_busy");
  }

  if (zone.status === "congested") {
    score -= 120;
    reasons.push("zone_congested");
  }
}

