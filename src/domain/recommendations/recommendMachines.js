import { getUtilizationReasons } from "./reasonCodes.js";

export function recommendMachines({ machines, congestedZones }) {
  return machines
    .map(machine => {
      let score = 0;
      const reasons = [];

      /* 1️⃣ Utilization */
      const utilReasons = getUtilizationReasons(machine);
      reasons.push(...utilReasons);

      if (utilReasons.includes("free")) score += 40;
      if (utilReasons.includes("busy")) score -= 30;

      /* 2️⃣ Zone congestion */
      const zone = congestedZones?.[machine.zoneId];
      if (zone?.status === "free") {
        score += 20;
        reasons.push("low_congestion");
      }
      if (zone?.status === "congested") {
        score -= 40;
        reasons.push("high_congestion");
      }

      /* 3️⃣ Confidence */
      if (machine.confidence >= 3) {
        score += 10;
        reasons.push("high_confidence");
      }

      return {
        machineId: machine.id,
        score,
        reasons
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}