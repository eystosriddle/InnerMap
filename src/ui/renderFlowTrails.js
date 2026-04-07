export function renderFlowTrails(trails) {

  const map = document.getElementById("map");

  document.querySelectorAll(".flow-trail").forEach(el => el.remove());

  trails.forEach(t => {

    const el = document.createElement("div");

    el.className = "flow-trail";

    el.style.left = t.x + "%";
    el.style.top = t.y + "%";

    map.appendChild(el);

  });

}