export function getUtilizationReasons(machine) {
  const reasons = [];

  if (machine.utilization === "free") {
    reasons.push("free");
  }
  if (machine.utilization === "busy") {
    reasons.push("busy");
  }

  if (machine.confidence >= 3) reasons.push("high_confidence");

  const age = Date.now() - machine.lastUpdate;
  if (age < 60_000) reasons.push("fresh_data");

  return reasons;
}

