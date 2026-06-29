export const getLeaderSlug = (leader) =>
  (leader.fullName || leader.name || leader.slug || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
