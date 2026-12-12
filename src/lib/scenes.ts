// Runs in <head> before the first paint, so it has to be plain script text.
// Picks a different scene from last time. ?scene=city asks for one by name.
export const sceneScript = `(() => {
  const scenes = ["meadow", "city", "sea"];
  const asked = new URLSearchParams(location.search).get("scene");
  let last;
  try { last = localStorage.getItem("rwScene"); } catch {}
  const others = scenes.filter((scene) => scene !== last);
  const scene = scenes.includes(asked) ? asked : others[Math.floor(Math.random() * others.length)];
  try { localStorage.setItem("rwScene", scene); } catch {}
  document.documentElement.dataset.scene = scene;
})();`;
