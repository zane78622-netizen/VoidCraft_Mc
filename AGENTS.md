<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep domain types and permission helpers in `src/lib/void`, management views in `src/components/void`, and distinct pages in `src/routes`; this separates reusable workflows from navigation.
- Use authenticated server functions to call permission-enforcing PostgreSQL RPCs for management writes; immutable audits and authorization must remain transactional and cannot trust the browser.
- Ranks and individual permission overrides live in protected tables separate from profiles; user-editable identity must never grant privileges.
- Store management entities in typed-kind records with structured payloads and separate conversations; this keeps shared moderation workflows consistent while retaining entity-specific validation.
- Founder provisioning requires a private invite and independently verified email; automatic provisioning is paused while signup auto-confirmation is enabled, since an auto-confirmed timestamp is not proof of ownership.
- Local source exports use the loopback-only launcher in scripts/start-local.mjs to map public Cloud settings into server environment variables; this keeps authenticated actions working without exporting privileged credentials or changing managed clients.
