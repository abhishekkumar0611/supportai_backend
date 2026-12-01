import crypto from "crypto";

export const generateSlug = (name = "") => {
  const baseSlug = String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50)
    .replace(/-+$/g, "");

  const uniqueSuffix = crypto.randomBytes(4).toString("hex");

  return `${baseSlug || "workspace"}-${uniqueSuffix}`;
};