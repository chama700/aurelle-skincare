import type { Product } from "./types";
import { formatPrice } from "./commerce";
import { PROMO_CONFIG } from "./promotions";
import { productIngredients, skinTypeLabels } from "./products";
import { finishLabels, formulaLabels, ritualSteps, usageLabels } from "./taxonomy";

/** Product-specific FAQ, generated from catalogue data so answers never drift. */
export function buildFaq(p: Product) {
  const ings = productIngredients(p);
  const items: { q: string; a: string }[] = [];
  const sensitive = p.skinTypes.includes("sensitive");
  items.push({
    q: `Is ${p.name} suitable for sensitive skin?`,
    a: sensitive
      ? `Yes. It is formulated with sensitive skin in mind and suits ${p.skinTypes.length === 5 ? "all skin types" : p.skinTypes.map((s) => skinTypeLabels[s].toLowerCase()).join(", ") + " skin"}. As with any new product, patch test on the inner arm for 24 hours first.`
      : `It is designed for ${p.skinTypes.map((s) => skinTypeLabels[s].toLowerCase()).join(", ")} skin. If your skin is reactive, patch test first or consider a gentler option from our sensitive-skin edit.`,
  });
  items.push({
    q: "When and how should I use it?",
    a: `${usageLabels[p.usage]}, at step ${p.ritualStep} of the ritual (${ritualSteps[p.ritualStep].toLowerCase()}). ${p.howToUse.join(" ")}`,
  });
  const active = ings.includes("encapsulated-retinal")
    ? "Use it in the evening and alternate with exfoliating acids (AHA/BHA) rather than layering them on the same night. Wear SPF 30 or higher every morning."
    : ings.includes("aha") || ings.includes("bha")
      ? "Avoid using it on the same evening as retinal. Exfoliating acids can increase sun sensitivity, so wear SPF every morning."
      : ings.includes("vitamin-c")
        ? "It pairs best with sunscreen in the morning. If you also use retinal, keep that for the evening."
        : "Yes — it is designed to layer with every step of the AURELLE ritual, including retinal and exfoliating acids.";
  items.push({ q: "Can I use it with other actives?", a: active });
  const claims = p.formula.map((f) => formulaLabels[f].toLowerCase());
  items.push({
    q: "What is the texture and scent like?",
    a: `${p.textureNote}, with a ${finishLabels[p.finish].toLowerCase()} finish. Scent: ${p.scent.toLowerCase()}.${claims.length ? ` The formula is ${claims.join(", ")}.` : ""}`,
  });
  items.push({
    q: "What are the shipping and return terms?",
    a: `Standard shipping is complimentary on orders over ${formatPrice(PROMO_CONFIG.freeShippingThreshold)} and orders ship within 24 hours. You can return any product within 30 days, even if opened.`,
  });
  return items;
}

