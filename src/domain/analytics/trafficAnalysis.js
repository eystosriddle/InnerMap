export function analyzeTraffic(zonesById) {

  const traffic = {}

  Object.values(zonesById).forEach(zone => {

    const machines = zone.machines || []

    const busy = machines.filter(m => m.utilization === "busy").length

    let level = "low"

    if (busy >= 5) level = "high"
    else if (busy >= 2) level = "medium"

    traffic[zone.id] = {
      trafficLevel: level,
      busyMachines: busy
    }

  })

  return traffic
}