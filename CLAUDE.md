@AGENTS.md

# Migration rules
- Goal: port this Vite+React brochure site to plain Astro + Tailwind (CSS-first v4). Same look, same copy, same URLs.
- Work on branch `astro-migration` only. Never push to main. One commit per phase.
- Convert components to .astro. Add React only for components that truly need state; use client:visible.
- No URL changes without a 301 redirect. Preserve every <title>, meta description, OG tag and alt text.
- VITE_* env vars become PUBLIC_*. Images go through astro:assets.
- Before every commit: `npm run build` must pass.
- Never delete the old Vite source until QA signs off; keep it under /legacy.

# Token efficiency
This file loads every turn: keep it short; add only rules that apply to every task.
- Output: no preamble, recap or restating the task. Default to ≤5 bullets or ≤150 words. Code tasks: return the change, not an explanation of it.
- Never trade accuracy for brevity: always report failing builds/tests with the relevant output, skipped steps, and anything needing a human decision.
- Reading: Grep/Glob first, then Read only the needed line range. Don't re-read a file you just edited or one already in context. Pipe logs through `tail`/`grep`; never paste full build or error logs.
- Acting: batch independent tool calls in one turn; use one multi-edit instead of many small ones. Delegate broad multi-file searches to a subagent so only the conclusion returns.
- Scope: touch only files the current phase needs. Don't "improve" unrelated code or add unrequested docs.
- Effort: use low effort/no extended thinking for mechanical work (renames, .jsx→.astro ports, redirects, formatting); reserve deep reasoning for routing, SEO-parity and build-config decisions. Use a smaller model for boilerplate.
- Tools: don't load or call MCP servers/connectors the task doesn't need.
- Context hygiene: one phase per session. At the end of a phase, put a ≤15-line handoff (decisions made, files changed, next step) in the commit message or PR description, so the next session starts fresh from it instead of from this history.
- If I misread a requirement, restate the corrected requirement once; don't keep both versions alive in the thread.
