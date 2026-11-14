import { repository } from "../data/repository.js";
import { icon } from "../ui/icons.js";
import { toast } from "../ui/toast.js";
import { statCard, animateStats } from "../ui/stat-card.js";
import { mountSelectMenu } from "../ui/select-menu.js";
import { esc, formatCurrency, formatShortDate } from "../utils/format.js";

const STATUS = {
  paid: { label: "Paid", badge: " badge--success" },
  sent: { label: "Sent", badge: " badge--brand" },
  draft: { label: "Draft", badge: "" },
  overdue: { label: "Overdue", badge: " badge--rose" },
};
const FILTERS = [
  { value: "all", label: "All" },
  ...Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label })),
];

const sum = (list) => list.reduce((total, inv) => total + inv.amount, 0);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

function header() {
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Finance</p>
        <h1 class="page-title">Billing &amp; invoices</h1>
        <p class="page-sub">Keep the commercial side of every customer relationship clear and current.</p>
      </div>
      <button class="btn btn--primary" type="button" data-create>${icon("plus", { size: 16 })}Create invoice</button>
    </header>`;
}

function skeleton() {
  const card = (h) =>
    `<div class="card"><div class="skeleton" style="height:${h}"></div></div>`;
  return `${header()}
    <div aria-busy="true" aria-label="Loading billing">
      <div class="stats__grid stats__grid--3">${[0, 1, 2].map(() => card("5.5rem")).join("")}</div>
      <div class="invoices">${card("20rem")}</div>
    </div>`;
}

function errorState() {
  return `<div class="card state-panel" role="alert">
    <span class="icon-chip">${icon("alert", { size: 20 })}</span>
    <h2 class="state-panel__title">We couldn’t load billing</h2>
    <p class="state-panel__text">Something went wrong while fetching invoices. Check your connection and try again.</p>
    <button class="btn btn--secondary" type="button" data-retry>Try again</button>
  </div>`;
}

function statsFor({ invoices, paidTrend }) {
  const needAttention = invoices.filter(
    (i) => i.status === "sent" || i.status === "overdue",
  );
  const drafts = invoices.filter((i) => i.status === "draft");
  const paid = invoices.filter((i) => i.status === "paid");
  return [
    {
      label: "Outstanding",
      value: sum(needAttention),
      prefix: "$",
      note: {
        tone: "warning",
        text: `${plural(needAttention.length, "invoice")} need${needAttention.length === 1 ? "s" : ""} attention`,
      },
    },
    {
      label: "Paid this month",
      value: sum(paid),
      prefix: "$",
      trend: paidTrend,
      trendNote: "vs. prior month",
    },
    {
      label: "Draft invoices",
      value: sum(drafts),
      prefix: "$",
      note: {
        tone: "muted",
        text: `${plural(drafts.length, "invoice")} awaiting review`,
      },
    },
  ];
}

function rowsMarkup(list) {
  if (!list.length) {
    return `<div class="state-panel">
      <span class="icon-chip">${icon("billing", { size: 20 })}</span>
      <h3 class="state-panel__title">No invoices found</h3>
      <p class="state-panel__text">No invoices have this status. Show all invoices to see everything you’ve billed.</p>
      <button class="btn btn--secondary" type="button" data-clear>Show all invoices</button>
    </div>`;
  }
  return `
    <div class="table-wrap">
      <table class="data-table">
        <caption class="sr-only">Recent invoices</caption>
        <thead><tr>
          <th scope="col">Invoice</th><th scope="col">Customer</th><th scope="col">Issued</th><th scope="col">Amount</th><th scope="col">Status</th>
        </tr></thead>
        <tbody>
          ${list
            .map((inv) => {
              const s = STATUS[inv.status];
              return `<tr>
              <th scope="row"><span class="invoice-id">${esc(inv.id)}</span></th>
              <td>${esc(inv.customer)}</td>
              <td><time datetime="${inv.issued}">${formatShortDate(inv.issued)}</time></td>
              <td><span class="amount">${formatCurrency(inv.amount)}</span></td>
              <td><span class="badge${s.badge}">${s.label}</span></td>
            </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>`;
}

export function render(outlet) {
  let alive = true;

  async function load() {
    outlet.innerHTML = skeleton();
    try {
      const data = await repository.getBilling();
      if (!alive) return;
      mount(data);
    } catch (error) {
      if (!alive) return;
      console.error(error);
      outlet.innerHTML = header() + errorState();
      outlet.querySelector("[data-retry]").addEventListener("click", load);
    }
  }

  function mount(data) {
    const stats = statsFor(data);
    outlet.innerHTML = `${header()}
      <section aria-labelledby="billing-stats-title">
        <h2 class="sr-only" id="billing-stats-title">Billing summary</h2>
        <ul class="stats__grid stats__grid--3" role="list">${stats.map((s, i) => statCard(s, i)).join("")}</ul>
      </section>
      <section class="card card--flush invoices reveal" style="--i:4" aria-labelledby="invoices-title">
        <header class="invoices__head">
          <div><p class="eyebrow">Invoices</p><h2 class="card__title" id="invoices-title">Recent invoices</h2></div>
          <div data-filter></div>
        </header>
        <div aria-live="polite" data-rows></div>
      </section>`;

    animateStats(outlet, stats);

    const rowsEl = outlet.querySelector("[data-rows]");
    let filter = "all";

    function mountFilter() {
      mountSelectMenu(outlet.querySelector("[data-filter]"), {
        label: "Filter by status",
        buttonLabel: (current) => `Status: ${current.label}`,
        options: FILTERS,
        value: filter,
        icon: "filter",
        chevron: false,
        onChange: (value) => {
          filter = value;
          renderRows();
        },
      });
    }

    function renderRows() {
      rowsEl.innerHTML = rowsMarkup(
        data.invoices.filter((i) => filter === "all" || i.status === filter),
      );
    }

    outlet.addEventListener("click", (event) => {
      if (event.target.closest("[data-create]"))
        toast(
          "Create invoice will be available once the invoice form is built.",
          { type: "info" },
        );
      if (event.target.closest("[data-clear]")) {
        filter = "all";
        mountFilter();
        renderRows();
      }
    });

    mountFilter();
    renderRows();
  }

  load();
  return () => {
    alive = false;
  };
}
