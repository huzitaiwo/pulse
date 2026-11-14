import { icon } from "./icons.js";
import { esc } from "../utils/format.js";
import { countUp } from "../utils/motion.js";

export const trendMarkup = (t, note = "vs. prior period") => `
  <p class="trend trend--${t.dir}">${icon(t.dir === "up" ? "arrow-up-right" : "arrow-down-right", { size: 14 })}<strong><span class="sr-only">${t.dir === "up" ? "Up" : "Down"} </span>${t.pct}%</strong>${note ? `<span class="trend__note">${esc(note)}</span>` : ""}</p>`;

export const noteMarkup = (n) => `
  <p class="stat__note"><span class="dot dot--${n.tone}" aria-hidden="true"></span>${esc(n.text)}</p>`;

/** s: { label, value, decimals, prefix, suffix, icon?, trend?, trendNote?, note?: { tone, text } } */
export const statCard = (s, i = 0, animate = true) => `
  <li class="card stat${animate ? " reveal" : ""}"${animate ? ` style="--i:${i + 1}"` : ""}>
    <div class="stat__top">
      <p class="stat__label">${esc(s.label)}</p>
      ${s.icon ? `<span class="icon-chip" aria-hidden="true">${icon(s.icon, { size: 16 })}</span>` : ""}
    </div>
    <p class="stat__value" data-count="${i}">${esc(s.prefix ?? "")}${s.value}${esc(s.suffix ?? "")}</p>
    ${s.trend ? trendMarkup(s.trend, s.trendNote) : noteMarkup(s.note)}
  </li>`;

export function animateStats(root, stats) {
  root.querySelectorAll("[data-count]").forEach((el) => {
    const s = stats[Number(el.dataset.count)];
    countUp(el, {
      to: s.value,
      decimals: s.decimals ?? 0,
      prefix: s.prefix ?? "",
      suffix: s.suffix ?? "",
    });
  });
}
