import { icon } from "../ui/icons.js";
import { toast } from "../ui/toast.js";
import { syncBanner, bindSyncBanner } from "../ui/sync-banner.js";

export function render(outlet, { session }) {
  outlet.innerHTML = `
    <header class="page-head reveal">
      <div>
        <p class="eyebrow">Knowledge</p>
        <h1 class="page-title">Documents</h1>
        <p class="page-sub">Give every project a single, organized home for the work that moves it forward.</p>
      </div>
    </header>
    ${session.live ? "" : syncBanner({ label: "Live documents", message: "Sign in to use persistent documents records." })}
    <section class="card state-panel reveal" style="--i:1;margin-top:var(--space-4)" aria-labelledby="documents-empty-title">
      <span class="icon-chip" aria-hidden="true">${icon("documents", { size: 20 })}</span>
      <h2 class="state-panel__title" id="documents-empty-title">No documents yet</h2>
      <p class="state-panel__text">Files and notes attached to your projects and customers will be collected here.</p>
      <button class="btn btn--secondary" type="button" data-upload>${icon("plus", { size: 16 })}Upload document</button>
    </section>`;

  bindSyncBanner(outlet);

  const onClick = (event) => {
    if (event.target.closest("[data-upload]"))
      toast("Document uploads are coming next.", { type: "info" });
  };
  outlet.addEventListener("click", onClick);
  return () => outlet.removeEventListener("click", onClick);
}
