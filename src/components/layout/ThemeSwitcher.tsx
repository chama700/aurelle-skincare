"use client";

import { useState } from "react";
import { useStorageItem, writeStorageItem } from "@/lib/hooks";
import { applyTheme, THEME_KEY, THEMES, type ThemeId } from "@/lib/themes";

/** Floating preview control for comparing the candidate themes on the live site. */
export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const saved = useStorageItem(THEME_KEY);
  const current = THEMES.find((t) => t.id === saved) ?? THEMES[0];
  const theme = current.id;

  const apply = (id: ThemeId) => {
    applyTheme(id);
    writeStorageItem(THEME_KEY, id);
  };

  return (
    <div className="fixed bottom-4 left-4 z-[90] font-sans">
      {open && (
        <div id="theme-panel" className="mb-2 w-72 border border-line-strong bg-porcelain p-3 shadow-[0_18px_50px_-20px_rgb(0_0_0/0.35)]">
          <p className="eyebrow mb-2 px-1 text-taupe">Theme preview</p>
          <ul className="space-y-1">
            {THEMES.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-pressed={theme === t.id}
                  onClick={() => apply(t.id)}
                  className={`flex w-full items-center gap-3 px-2 py-2 text-left transition-colors ${theme === t.id ? "bg-sand" : "hover:bg-sand/60"}`}
                >
                  <span className="flex shrink-0">
                    {t.swatch.map((c) => (
                      <span key={c} className="-ml-1 size-5 rounded-full border border-black/10 first:ml-0" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{t.name}</span>
                    <span className="block truncate text-xs text-taupe">{t.note}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="theme-panel"
        onClick={() => setOpen((o) => !o)}
        className="eyebrow flex h-10 items-center gap-2 border border-line-strong bg-porcelain px-4 text-ink shadow-[0_10px_30px_-14px_rgb(0_0_0/0.4)]"
      >
        <span className="size-3 rounded-full" style={{ background: current.swatch[1] }} />
        Theme · {current.name}
      </button>
    </div>
  );
}
