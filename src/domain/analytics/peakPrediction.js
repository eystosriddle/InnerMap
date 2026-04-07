export function predictPeaks({ zonesById }) {

  const predictions = [];

  Object.values(zonesById).forEach(zone => {

    const ratio = zone.utilizationRatio ?? 0;

    let risk = "low";

    if (ratio > 0.9) {
      risk = "imminent";
    }
    else if (ratio > 0.7) {
      risk = "rising";
    }

    if (risk !== "low") {

      predictions.push({
        zoneId: zone.id,
        risk,
        message:
          risk === "imminent"
            ? `${zone.id} likely to become congested soon`
            : `${zone.id} demand rising — monitor capacity`
      });

    }

  });

  return predictions;

}