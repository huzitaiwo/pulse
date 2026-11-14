import { repository } from "../data/repository.js";
import { icon } from "../ui/icons.js";
import { mountSelectMenu } from "../ui/select-menu.js";
import { esc, initials, formatRelative } from "../utils/format.js";

const FILTERS = [
  { value: "all", label: "All activity" },
  { value: "project", label: "Projects" },
  { value: "file", label: "Files" },
  { value: "milestone", label: "Milestones" },
  { value: "customer", label: "Customers" },
];
const GROUP_LABELS = {
  today: "Today",
  yesterday: "Yesterday",
  earlier: "Earlier",
};
const toneClass = (t) => (t ? ` avatar--${t}` : "");

function header() {
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Workspace</p>
        <h1 class="page-title">Activity</h1>
        <p class="page-sub">A complete, chronological view of the moments shaping your work.</p>
      </div>
      <div data-filter></div>
    </header>`;
}

function skeleton() {
  return `${header()}
    <div class="card activity-card" aria-busy="true" aria-label="Loading activity">
      <div class="skeleton" style="height:18rem"></div>
    </div>`;
}

function errorState() {
  return `<div class="card state-panel" role="alert">
    <span class="icon-chip">${icon("alert", { size: 20 })}</span>
    <h2 class="state-panel__title">We couldn’t load activity</h2>
    <p class="state-panel__text">Something went wrong while fetching the activity feed. Check your connection and try again.</p>
    <button class="btn btn--secondary" type="button" data-retry>Try again</button>
  </div>`;
}

function itemMarkup(a) {
  return `
    <li class="timeline__item">
      <span class="avatar${toneClass(a.tone)}" aria-hidden="true">${initials(a.actor)}</span>
      <div>
        <p class="timeline__text"><strong>${esc(a.actor)}</strong> ${esc(a.verb)} <a href="${esc(a.href)}">${esc(a.target)}</a></p>
        <time class="timeline__time" datetime="${new Date(Date.now() - a.minutesAgo * 60000).toISOString()}">${formatRelative(a.minutesAgo)}</time>
      </div>
    </li>`;
}

function feedMarkup(items) {
  if (!items.length) {
    return `<div class="state-panel">
      <span class="icon-chip">${icon("activity", { size: 20 })}</span>
      <h2 class="state-panel__title">No activity here yet</h2>
      <p class="state-panel__text">Nothing matches this filter. Show all activity to see everything happening in your workspace.</p>
      <button class="btn btn--secondary" type="button" data-clear>Show all activity</button>
    </div>`;
  }
  const groups = [...new Set(items.map((a) => a.group))];
  return groups
    .map(
      (g, i) => `
    <section class="activity-group" aria-labelledby="activity-group-${i}">
      <h2 class="activity-group__label" id="activity-group-${i}">${GROUP_LABELS[g] ?? esc(g)}</h2>
      <ol class="timeline" role="list">${items
        .filter((a) => a.group === g)
        .map(itemMarkup)
        .join("")}</ol>
    </section>`,
    )
    .join("");
}

export function render(outlet) {
  let alive = true;

  async function load() {
    outlet.innerHTML = skeleton();
    try {
      const items = await repository.getActivity();
      if (!alive) return;
      mount(items);
    } catch (error) {
      if (!alive) return;
      console.error(error);
      outlet.innerHTML = header() + errorState();
      outlet.querySelector("[data-retry]").addEventListener("click", load);
    }
  }

  function mount(items) {
    outlet.innerHTML = `${header()}
      <section class="card activity-card reveal" aria-label="Activity feed" aria-live="polite" data-feed></section>`;
    const feedEl = outlet.querySelector("[data-feed]");
    let filter = "all";

    function mountFilter() {
      mountSelectMenu(outlet.querySelector("[data-filter]"), {
        label: "Filter activity",
        options: FILTERS,
        value: filter,
        icon: "filter",
        onChange: (value) => {
          filter = value;
          renderFeed();
        },
      });
    }

    function renderFeed() {
      feedEl.innerHTML = feedMarkup(
        items.filter((a) => filter === "all" || a.type === filter),
      );
    }

    feedEl.addEventListener("click", (event) => {
      if (event.target.closest("[data-clear]")) {
        filter = "all";
        mountFilter();
        renderFeed();
      }
    });

    mountFilter();
    renderFeed();
  }

  load();
  return () => {
    alive = false;
  };
}
