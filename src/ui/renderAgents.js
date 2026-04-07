export function renderAgents(agents) {

  const container = document.getElementById("map");
  if (!container) return;

  agents.forEach(agent => {

    let el = document.getElementById("agent-" + agent.id);

    if (!el) {
      el = document.createElement("div");
      el.className = "agent";
      el.id = "agent-" + agent.id;
      container.appendChild(el);
    }

    const x = agent.x * 10;
    const y = agent.y * 10;

    el.style.transform = `translate(${x}px, ${y}px)`;

    // trail
    const trail = document.createElement("div");
    trail.className = "trail";
    trail.style.left = x + "px";
    trail.style.top = y + "px";

    container.appendChild(trail);

    setTimeout(() => trail.remove(), 2000);

  });

}