export function buildOwnerRecommendations({
  zonesById,
  layoutSuggestions = [], 
  peakPredictions = []
}) {

  const recommendations = [];

  Object.values(zonesById).forEach(zone => {

    let score = 0;

    /* OVERLOAD */

    if (zone.utilizationRatio > 1) {

      score = zone.utilizationRatio * 10;

      recommendations.push({
        type: "capacity",
        zoneId: zone.id,
        score,
        message: `Add more machines in ${zone.id} (demand exceeds capacity)`
      });

    }

    /* CONGESTION */

    if (zone.status === "congested") {

      score = 8;

      recommendations.push({
        type: "traffic",
        zoneId: zone.id,
        score,
        message: `${zone.id} frequently congested`
      });

    }

    /* UNDERUSED */

    if (zone.utilizationRatio < 0.3) {

      score = 4;

      recommendations.push({
        type: "underused",
        zoneId: zone.id,
        score,
        message: `${zone.id} is underused — consider moving equipment here`
      });

    }

  });

  /* LAYOUT OPTIMIZATION */

  layoutSuggestions.forEach(s => {

    recommendations.push({
      type: "layout",
      zoneId: s.zoneFrom,
      score: 6,
      message: s.message
    });

  });

  /* PEAK PREDICTION */

  peakPredictions.forEach(p => {

  recommendations.push({
    type: "prediction",
    zoneId: p.zoneId,
    score: 7,
    message: p.message
  });

});

  /* SMART SORT */

  return recommendations.sort((a,b) => b.score - a.score);

}