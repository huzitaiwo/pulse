import { repository } from "../data/repository.js";
import { icon } from "../ui/icons.js";
import { toast } from "../ui/toast.js";
import { esc } from "../utils/format.js";

function header() {
  return `
    <header class="page-head">
      <div>
        <p class="eyebrow">Administration</p>
        <h1 class="page-title">Settings</h1>
        <p class="page-sub">Manage the workspace details and conventions that keep PULSE running smoothly.</p>
      </div>
    </header>`;
}

function skeleton() {
  return `${header()}
    <div class="card settings-card" aria-busy="true" aria-label="Loading settings"><div class="skeleton" style="height:19rem"></div></div>`;
}

function errorState() {
  return `<div class="card state-panel" role="alert">
    <span class="icon-chip">${icon("alert", { size: 20 })}</span>
    <h2 class="state-panel__title">We couldn’t load settings</h2>
    <p class="state-panel__text">Something went wrong while fetching workspace details. Check your connection and try again.</p>
    <button class="btn btn--secondary" type="button" data-retry>Try again</button>
  </div>`;
}

function sectionsFor(session, data) {
  return [
    {
      href: "#/settings/workspace",
      icon: "customers",
      title: "Workspace",
      desc: `${session.workspace.name} · ${data.memberCount} members`,
    },
    {
      href: "#/settings/roles",
      icon: "team",
      title: "People & permissions",
      desc: "Roles, access, and invitations",
    },
    {
      href: "#/settings/notifications",
      icon: "bell",
      title: "Notifications",
      desc: "Configure workspace alerts",
    },
    {
      href: "#/settings/integrations",
      icon: "command",
      title: "Integrations",
      desc: "Connected apps and API access",
    },
  ];
}

export function render(outlet, { session }) {
  let alive = true;

  async function load() {
    outlet.innerHTML = skeleton();
    try {
      const data = await repository.getSettings();
      if (!alive) return;
      outlet.innerHTML = `${header()}
        <section class="card card--flush settings-card reveal" aria-label="Settings sections">
          <ul class="settings-list" role="list">
            ${sectionsFor(session, data)
              .map(
                (s) => `
              <li>
                <a class="settings-row" href="${s.href}">
                  <span class="icon-chip" aria-hidden="true">${icon(s.icon, { size: 18 })}</span>
                  <span class="settings-row__text">
                    <span class="settings-row__title">${esc(s.title)}</span>
                    <span class="settings-row__desc">${esc(s.desc)}</span>
                  </span>
                  ${icon("chevron", { size: 16 })}
                </a>
              </li>`,
              )
              .join("")}
          </ul>
        </section>
        ${
          session.live
            ? ""
            : `
        <section class="card cta-card reveal" style="--i:1" aria-labelledby="cta-title">
          <div class="cta-card__text">
            ${icon("shield", { size: 20 })}
            <p class="eyebrow">Persistent workspace</p>
            <h2 class="cta-card__title" id="cta-title">Sign in to activate live PULSE records</h2>
            <p class="cta-card__desc">Connect your authenticated workspace to create protected records, upload document versions, and collaborate with your team.</p>
          </div>
          <button class="btn btn--primary" type="button" data-sign-in>Sign in to PULSE</button>
        </section>`
        }`;
    } catch (error) {
      if (!alive) return;
      console.error(error);
      outlet.innerHTML = header() + errorState();
      outlet.querySelector("[data-retry]").addEventListener("click", load);
    }
  }

  const onClick = (event) => {
    if (event.target.closest("[data-sign-in]"))
      toast(
        "Sign-in will be available once the authentication page is built.",
        { type: "info" },
      );
  };
  outlet.addEventListener("click", onClick);

  load();
  return () => {
    alive = false;
    outlet.removeEventListener("click", onClick);
  };
}
