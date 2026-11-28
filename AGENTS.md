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

- Keep owner-supplied certificate records in `src/data/certifications.ts` and render them through the portfolio Certifications section; separate records from presentation so uploaded documents can be added without changing the page layout.
- Load Three.js and its controls inside the technology demo's browser effect, resolve scene colors from CSS tokens, and dispose graphics on unmount; this keeps SSR safe and avoids leaked GPU resources.
- Keep the robot's original model, laboratory, browser runtime, and React message interface separate; lazy-load the runtime from an effect so the portfolio remains server-renderable and a licensed model can replace the original independently.
- Merge static meshes only within each movable robot joint and resolve materials from global CSS tokens; this reduces draw calls without breaking articulation or theme consistency.
- Keep robot poses in renderer-independent `robot/motion.ts`; dev-only `window.__robot` exposes `lookAt(x,y)`, `sim(seconds)`, and `pose` for deterministic inspection, while `[data-scene-ready]` and stage draw-call/triangle attributes verify rendering without waiting on software GPU speed.
- Expand the processor demo through the browser Fullscreen API with an overlay fallback and synchronized exit controls; this supports restricted previews and browsers without element fullscreen.
- Keep portfolio page bodies in reusable presentation modules and shared navigation/footer/chat in the root shell; each leaf owns metadata so pages remain independently shareable.
- Retired login/admin URLs redirect home; leave existing stored contact messages and their access policies intact rather than weakening privacy when removing the dashboard.
- Portfolio AI runs only through a validated server function with the gateway SDK and public owner facts; never include private messages or authentication data in its prompt.
- Robot speech uses browser speech synthesis after an explicit user action and a shared speaking event to articulate the jaw; cancel audio on dismissal and unmount to avoid unsolicited or overlapping speech.
