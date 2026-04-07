import { recommendMachines } from "../domain/recommendations/recommendMachines.js";

export function getRecommendationsFromMap({ machines, congestedZones }) {
  return recommendMachines({
    machines,
    congestedZones
  });
}