const ZONE_NAMES = {
  glute_hip_zone: "Glute & Hip Zone",
  staircase_upper: "Staircase (Upper)",
  female_locker: "Female Locker Room",
  male_locker: "Male Locker Room",
  trainers_office: "Trainers Office",
  upper_body_1: "Upper Body Machines",
  staircase_trainig: "Staircase Training",
  hit_stretch: "HIT / Stretch Zone",
  upper_body_2: "Upper Body Machines 2",
  staircase_lower: "Staircase (Lower)",
  leg_arm: "Leg & Arm Zone",
  tennis_court1: "Tennis Court 1",
  tennis_court2: "Tennis Court 2",
  arm_zone: "Arm Zone",
  weight_stack1: "Weight Stack",
  mini_barbells: "Mini Barbells",
  weight_stack_wipes: "Weight Stack & Wipes"
};

function zoneName(id) {
  return ZONE_NAMES[id] || id.replace(/_/g, " ");
}

export function renderOwnerDashboard({ zonesById, ownerRecommendations }) {
  window._lastZonesById = zonesById;
  renderGymHealth(zonesById);
  renderZoneAlerts(zonesById);
  renderZoneInsightsBars(zonesById);
  renderOwnerRecommendations(ownerRecommendations);
}

/* =====================
   GYM HEALTH
===================== */
function renderGymHealth(zonesById) {
  const panel = document.getElementById("gym-health");
  if (!panel) return;

  const zones = Object.values(zonesById);
  const congested = zones.filter(z => z.status === "congested").length;
  const busy = zones.filter(z => z.status === "busy").length;
  const free = zones.filter(z => z.status === "free").length;

  panel.innerHTML = `
    <div class="health-row free">
      <span>Free zones</span>
      <span>${free}</span>
    </div>
    <div class="health-row busy">
      <span>Busy zones</span>
      <span>${busy}</span>
    </div>
    <div class="health-row congested">
      <span>Congested zones</span>
      <span>${congested}</span>
    </div>
  `;
}

/* =====================
   ZONE ALERTS
===================== */
function renderZoneAlerts(zonesById) {
  const panel = document.getElementById("zone-alerts");
  if (!panel) return;

  const alerts = Object.values(zonesById)
    .filter(z => z.status !== "free")
    .sort((a, b) => {
      const order = { congested: 0, busy: 1 };
      return order[a.status] - order[b.status];
    });

  if (alerts.length === 0) {
    panel.innerHTML = `
      <div class="alert alert-low">All zones operating normally</div>
    `;
    return;
  }

  panel.innerHTML = alerts.map(z => `
    <div class="alert alert-${z.status === "congested" ? "high" : "medium"}">
      ${z.status === "congested" ? "⚠" : "•"} 
      ${zoneName(z.zoneId)} — ${z.status}
    </div>
  `).join("");
}

/* =====================
   ZONE INSIGHTS W/ BARS
===================== */
function renderZoneInsightsBars(zonesById) {
  const panel = document.getElementById("zone-insights");
  if (!panel) return;

  panel.innerHTML = "";

  Object.values(zonesById)
    .sort((a, b) => b.load - a.load)
    .forEach(z => {
      const pct = Math.min(Math.round(z.load * 100), 100);
      const el = document.createElement("div");
      el.className = "zone-insight";
      el.innerHTML = `
        <div class="title">${zoneName(z.zoneId)}</div>
        <div class="load-bar-wrap">
          <div class="load-bar ${z.status}" style="width: ${pct}%"></div>
        </div>
        <div class="meta">
          <span>${pct}% utilized</span>
          <span class="risk-${z.status === "congested" ? "high" : z.status === "busy" ? "medium" : "low"}">
            ${z.status}
          </span>
        </div>
      `;
      panel.appendChild(el);
    });
}

/* =====================
   OWNER RECOMMENDATIONS
===================== */
function renderOwnerRecommendations(recs) {
  const panel = document.getElementById("owner-recommendations");
  if (!panel) return;

  if (!recs || recs.length === 0) {
    panel.innerHTML = `<div class="alert alert-low">No recommendations at this time</div>`;
    return;
  }

  panel.innerHTML = recs.slice(0, 5).map(r => `
    <div class="rec-item">
      <strong>${zoneName(r.zoneId || "")}</strong>
      ${r.message || ""}
    </div>
  `).join("");
}

window.renderZoneInsightsBars_global = function() {
  const zonesById = window._lastZonesById;
  if (zonesById) renderZoneInsightsBars(zonesById);
};