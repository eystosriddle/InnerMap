export function analyzeUtilization (zonesById) {

  const results = {}

  Object.values(zonesById).forEach(zone => {

    const machines = zone.machines || []

    if (machines.length === 0) return

    const used = machines.filter(m => m.utilization === "busy").length

    const ratio = used / machines.length

    results[zone.id] = {
      utilizationRatio: ratio,
      machineCount: machines.length
    }

  })

  return results
}