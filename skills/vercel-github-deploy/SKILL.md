---
name: vercel-github-deploy
description: Prepare, build and publish web applications that must deploy on Vercel from a GitHub repository. Use whenever a project should be made Vercel-compatible, configured for GitHub-to-Vercel deployment, or released through that workflow.
---

# Vercel + GitHub

Treat GitHub as the source of truth and Vercel as the hosting target.

1. Inspect the repository, package manager and current scripts before changing them.
2. Keep web apps compatible with Vercel's supported runtimes. For Next.js apps, use `next dev`, `next build` and `next start`.
3. Remove or isolate provider-specific deployment wiring that conflicts with Vercel. Do not introduce Cloudflare Worker, Sites, or other host-specific runtime requirements unless the user explicitly requests them.
4. Keep secrets in Vercel environment variables; do not commit them.
5. Run the production build before handoff.
6. When the user asks to publish, confirm the intended GitHub repository and push the validated source. Vercel deployments should follow from that repository connection.

If the user has not linked the repository to Vercel, provide the minimal Vercel settings: Framework Preset `Next.js`, build command `pnpm run build`, and the project root as the root directory.
