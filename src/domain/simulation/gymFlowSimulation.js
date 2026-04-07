export function createGymSimulation({ zones, machines }) {

  const agents = [];

  function spawnAgents(count) {

    for (let i = 0; i < count; i++) {

      agents.push({
        id: i,
        x: Math.random() * 50,
        y: Math.random() * 50,
        targetMachine: null,
        progress: 0
      });

    }

  }

  function chooseMachine() {

    if (!machines || machines.length === 0) return null;

    return machines[Math.floor(Math.random() * machines.length)];

  }

  function step() {

    agents.forEach(agent => {

      if (!agent.targetMachine) {

        agent.targetMachine = chooseMachine();
        agent.progress = 0;

      }

      if (!agent.targetMachine) return;

      const tx = agent.targetMachine.x;
      const ty = agent.targetMachine.y;

      agent.x += (tx - agent.x) * 0.05;
      agent.y += (ty - agent.y) * 0.05;

      agent.progress += 0.02;

      if (agent.progress > 1) {

        agent.targetMachine = null;

      }

    });

  }

  return {
    spawnAgents,
    step,
    agents
  };

}