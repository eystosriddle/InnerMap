function renderRecommendations(recommendations, machines) {
  recommendations.forEach(r => {
    console.log(
      "✅ RECOMMENDED:",
      r.machineId,
      "because →",
      r.reasons.join(", ")
    );
  });
}

el.dataset.reasons = recommendation.reasons.join(",");
el.dataset.score = recommendation.score;