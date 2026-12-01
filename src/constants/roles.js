
export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  OWNER: "owner",
  ADMIN: "admin",
  MANAGER: "manager",
  AGENT: "agent",
  CUSTOMER: "customer",
  AI_AGENT: "ai_agent",
});

export const ORGANIZATION_ROLES = Object.freeze([
  ROLES.OWNER,
  ROLES.ADMIN,
  ROLES.MANAGER,
  ROLES.AGENT,
]);

export default ROLES;
