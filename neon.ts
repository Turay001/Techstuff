import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // TechStuff AI (Phase 3): provision requested Neon services.
  // Postgres is implicit for every Neon project.
  auth: true,
  functions: {},
  buckets: {
    // Private by default; use signed/authorized access patterns for workspace files.
    uploads: { access: "private" },
  },
  // Branch policy: keep default branch stable; auto-expire accidental dev branches.
  branch: (branch) => {
    if (branch.isDefault) return {};
    if (!branch.exists) return { ttl: "7d" };
    return {};
  },
});
