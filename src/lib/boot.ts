const KEY = "rwBooted";

// Runs in <head> before the first paint, so it has to be plain script text.
// Marks the page when this tab has already seen the boot screen.
export const bootScript = `(() => {
  try { if (sessionStorage.getItem("${KEY}")) document.documentElement.dataset.booted = ""; } catch {}
})();`;

export const hasBooted = () => "booted" in document.documentElement.dataset;

export function rememberBoot() {
  document.documentElement.dataset.booted = "";
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // With storage blocked it plays again on the next load
  }
}
