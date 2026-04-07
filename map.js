import { getRecommendationsFromMap } from "./src/adapter/RecommendationAdapter.js";
import { calculateZoneLoad } from "./src/domain/recommendations/zoneLoad.js";
import { buildZoneInsights } from "./src/domain/insights/zoneInsights.js";
import { buildOwnerRecommendations } from "./src/domain/recommendations/ownerRecommendations.js";
import { analyzeUtilization } from "./src/domain/analytics/utilizationAnalysis.js";
import { analyzeTraffic } from "./src/domain/analytics/trafficAnalysis.js";
import { analyzeDeadZones } from "./src/domain/analytics/deadZoneAnalysis.js";
import { optimizeLayout } from "./src/domain/analytics/layoutOptimization.js";
import { predictPeaks } from "./src/domain/analytics/peakPrediction.js";
import { predictQueues } from "./src/domain/analytics/queuePrediction.js";
import { renderHeatmap } from "./src/ui/heatmapRenderer.js";
import { renderOwnerDashboard } from "./src/ui/renderOwnerDashboard.js";
import { createGymSimulation } from "./src/domain/simulation/gymFlowSimulation.js";
import { renderAgents } from "./src/ui/renderAgents.js";
import { createFlowTracker } from "./src/domain/simulation/flowTracker.js";
import { renderFlowTrails } from "./src/ui/renderFlowTrails.js";

fetch("./mapData.json")
  .then(r => r.json())
  .then(data => initMap(data));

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

function initMap(data) {
  const map = document.getElementById("map");
  if (!map) return;

  const machineElements = [];
  const machineState = {};
  let currentZonesById = {};
  let selectedZoneId = null;

  const flowTracker = createFlowTracker();
  const simulation = createGymSimulation({ zones: data.zones });
  simulation.spawnAgents(20);

  setInterval(() => {
    simulation.step(currentZonesById);
    renderAgents(simulation.agents);
    renderFlowTrails(flowTracker.getTrails());
  }, 1000);

  // Зоны
  data.zones.forEach(z => {
    const el = document.createElement("div");
    el.className = "zone area";
    el.dataset.id = z.id;
    el.style.left = z.x + "%";
    el.style.top = z.y + "%";
    el.style.width = z.width + "%";
    el.style.height = z.height + "%";
    const label = document.createElement("div");
    label.className = "zone-label";
    label.textContent = z.name || z.id;
    el.appendChild(label);
    map.appendChild(el);

    // Один обработчик клика на зону
    el.addEventListener("click", () => {
      const zone = currentZonesById[z.id];
      if (!zone) return;
      document.querySelectorAll(".zone.area")
        .forEach(z => z.classList.remove("zone-selected"));
      el.classList.add("zone-selected");
      selectedZoneId = z.id;
      showZoneDetail(zone, z.id);
    });
  });

  // Машины
  data.machines.forEach(m => {
    const el = document.createElement("div");
    el.className = "zone machine";
    el.dataset.id = m.id;
    el.dataset.zoneId = m.zone;
    el.style.left = m.x + "%";
    el.style.top = m.y + "%";
    el.style.width = m.width + "%";
    el.style.height = m.height + "%";
    el.textContent = m.name;
    map.appendChild(el);
    machineElements.push(el);
    machineState[m.id] = {
      busyVotes: 0,
      freeVotes: 3,
      lastUpdate: Date.now()
    };
    el.addEventListener("click", (e) => {
      e.stopPropagation(); // не пробрасывать клик на зону
      updateRecommendations();
    });
  });

  // Глобальная функция для кнопки Back
  window._clearZoneSelection = function() {
    selectedZoneId = null;
    document.querySelectorAll(".zone.area")
      .forEach(z => z.classList.remove("zone-selected"));
    if (window._lastZonesById) {
      renderOwnerDashboard({
        zonesById: window._lastZonesById,
        ownerRecommendations: window._lastOwnerRecs || []
      });
    }
  };

  function showZoneDetail(zone, zoneId) {
    const panel = document.getElementById("zone-insights");
    if (!panel) return;

    const pct = Math.min(Math.round(zone.load * 100), 100);
    const machines = zone.machines || [];
    const busy = machines.filter(m => m.utilization === "busy").length;
    const free = machines.filter(m => m.utilization === "free").length;

    panel.innerHTML = `
      <div class="zone-detail">
        <div class="zone-detail-name">${zoneName(zoneId)}</div>
        <div class="load-bar-wrap" style="margin:10px 0 6px;">
          <div class="load-bar ${zone.status}" style="width:${pct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:rgba(255,255,255,0.4);margin-bottom:12px;">
          <span>${pct}% utilized</span>
          <span class="risk-${zone.status === 'congested' ? 'high' : zone.status === 'busy' ? 'medium' : 'low'}">${zone.status}</span>
        </div>
        <div class="zone-detail-stats">
          <div class="stat-row"><span>Free machines</span><span style="color:#3cdc78">${free}</span></div>
          <div class="stat-row"><span>Busy machines</span><span style="color:#ffb428">${busy}</span></div>
          <div class="stat-row"><span>Total machines</span><span>${machines.length}</span></div>
        </div>
        ${machines.length > 0 ? `
          <div style="margin-top:14px;font-size:10px;font-weight:600;letter-spacing:0.08em;color:rgba(255,255,255,0.3);text-transform:uppercase;margin-bottom:8px;">Machines</div>
          ${machines.map(m => `
            <div class="machine-row">
              <span>${m.id.replace(/_/g, " ")}</span>
              <span class="${m.utilization === 'busy' ? 'risk-medium' : 'risk-low'}">${m.utilization}</span>
            </div>
          `).join("")}
        ` : ""}
        <button onclick="window._clearZoneSelection()"
          style="margin-top:14px;width:100%;padding:7px;background:transparent;border:1px solid rgba(255,255,255,0.1);border-radius:6px;color:rgba(255,255,255,0.4);font-size:11px;cursor:pointer;">
          ← Back to all zones
        </button>
      </div>
    `;
  }

  function simulateTraffic() {
    const hour = new Date().getHours();
    const isPeak =
      (hour >= 7 && hour <= 9) ||
      (hour >= 12 && hour <= 14) ||
      (hour >= 17 && hour <= 20);
    const busyChance = isPeak ? 0.55 : 0.25;

    Object.keys(machineState).forEach(id => {
      const isBusy = Math.random() < busyChance;
      machineState[id] = {
        busyVotes: isBusy ? 3 : 0,
        freeVotes: isBusy ? 0 : 3,
        lastUpdate: Date.now()
      };
    });
    updateRecommendations();
  }

  simulateTraffic();
  setInterval(simulateTraffic, 30000);

  function normalizeMachines() {
    const now = Date.now();
    return machineElements.map(el => {
      const s = machineState[el.dataset.id];
      let utilization = "unknown";
      let confidence = 0;
      if (s) {
        const total = s.busyVotes + s.freeVotes;
        if (total > 0) {
          utilization = s.busyVotes > s.freeVotes ? "busy" : "free";
          confidence = total;
        }
      }
      return {
        id: el.dataset.id,
        zoneId: el.dataset.zoneId,
        utilization,
        confidence,
        lastUpdate: s?.lastUpdate || now
      };
    });
  }

  function updateRecommendations() {
    const machines = normalizeMachines();
    const zonesById = calculateZoneLoad({ machines, zones: data.zones });
    currentZonesById = zonesById;
    window._lastZonesById = zonesById;

    const utilization = analyzeUtilization(zonesById);
    const traffic = analyzeTraffic(zonesById);
    const deadZones = analyzeDeadZones(zonesById);
    const layoutSuggestions = optimizeLayout({ zonesById });
    const peakPredictions = predictPeaks({ zonesById });
    predictQueues({ zonesById });

    const ownerRecommendations = buildOwnerRecommendations({
      zonesById, utilization, traffic,
      deadZones, layoutSuggestions, peakPredictions
    });
    window._lastOwnerRecs = ownerRecommendations;

    const recommendations = getRecommendationsFromMap({
      machines, zones: data.zones, congestedZones: zonesById
    });

    renderRecommendations(recommendations);
    renderZoneCongestion(zonesById);
    renderHeatmap(zonesById);

    // Если зона выбрана — обновить детали, иначе общий dashboard
    if (selectedZoneId && zonesById[selectedZoneId]) {
      showZoneDetail(zonesById[selectedZoneId], selectedZoneId);
    } else {
      renderOwnerDashboard({ zonesById, ownerRecommendations });
    }
  }

  function renderRecommendations(recommendations) {
    const ids = recommendations.map(r => r.machineId);
    machineElements.forEach(el => {
      el.classList.toggle("recommended", ids.includes(el.dataset.id));
      el.classList.toggle("avoid", !ids.includes(el.dataset.id));
    });
  }

  function renderZoneCongestion(zonesById) {
    document.querySelectorAll(".zone.area").forEach(el => {
      el.classList.remove("zone-free", "zone-busy", "zone-congested");
      const zone = zonesById[el.dataset.id];
      if (!zone) return;
      el.classList.add(`zone-${zone.status}`);
    });
  }
}