---
name: Workspace package removal
description: Reliable dependency removal in pnpm workspaces on Replit.
---

In a pnpm monorepo, the package-removal helper may report success while leaving dependencies in artifact-level manifests. Verify the owning workspace's `package.json`; if it remains, use a workspace-scoped `pnpm remove --filter <workspace>` and confirm the lockfile and manifests afterward.

**Why:** A root-level removal in this workspace did not remove dependencies declared by the frontend and API workspace packages.

**How to apply:** When adding or removing packages in this repository, target the owning workspace package and verify its manifest rather than trusting a successful helper response alone.