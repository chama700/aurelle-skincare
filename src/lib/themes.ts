/** Theme preview — palettes + type pairings defined in globals.css under :root[data-theme]. */
export const THEMES = [
  { id: "ivoire", name: "Ivoire", note: "Current — ivory, champagne, umber", swatch: ["#f6f1e9", "#c9ad84", "#2a201a"] },
  { id: "sauge", name: "Sauge", note: "Botanical — sage, brass, forest", swatch: ["#eef0e7", "#b0975c", "#1d2a22"] },
  { id: "rose", name: "Rose Argile", note: "Couture — blush clay, aubergine", swatch: ["#f6ece8", "#c48f80", "#2e1a1c"] },
  { id: "mineral", name: "Minéral", note: "Gallery — stone, bronze, black", swatch: ["#f1f0ec", "#9c7b4f", "#121212"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_KEY = "aurelle:theme";

/** Runs in <head> before paint: ?theme= wins, then the saved choice. */
export const themeScript = `try{var q=new URLSearchParams(location.search).get("theme");var ok=${JSON.stringify(THEMES.map((t) => t.id))};if(q&&ok.indexOf(q)>-1)localStorage.setItem("${THEME_KEY}",q);var t=localStorage.getItem("${THEME_KEY}");if(t&&ok.indexOf(t)>-1&&t!=="ivoire")document.documentElement.dataset.theme=t}catch(e){}`;

export function applyTheme(id: ThemeId) {
  const root = document.documentElement;
  if (id === "ivoire") delete root.dataset.theme;
  else root.dataset.theme = id;
}
