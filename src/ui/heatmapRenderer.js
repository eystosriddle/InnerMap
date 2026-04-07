export function renderHeatmap(zonesById) {

  document.querySelectorAll(".zone.area").forEach(el => {

    const zone = zonesById[el.dataset.id];
    if (!zone) return;

    const ratio = zone.utilizationRatio ?? 0;

    let heat = "heat-low";

    if (ratio > 0.7) heat = "heat-high";
    else if (ratio > 0.4) heat = "heat-medium";

    el.classList.remove(
      "heat-low",
      "heat-medium",
      "heat-high"
    );

    el.classList.add(heat);

  });

}