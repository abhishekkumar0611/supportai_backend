export const PERMISSIONS = Object.freeze({
  ORGANIZATION_READ: "organization:read",
  ORGANIZATION_UPDATE: "organization:update",

  MEMBER_READ: "member:read",
  MEMBER_INVITE: "member:invite",
  MEMBER_UPDATE_ROLE: "member:update_role",
  MEMBER_REMOVE: "member:remove",

  CUSTOMER_CREATE: "customer:create",
  CUSTOMER_READ: "customer:read",
  CUSTOMER_UPDATE: "customer:update",
  CUSTOMER_DELETE: "customer:delete",

  TICKET_CREATE: "ticket:create",
  TICKET_READ: "ticket:read",
  TICKET_UPDATE: "ticket:update",
  TICKET_DELETE: "ticket:delete",
  TICKET_ASSIGN: "ticket:assign",

  KNOWLEDGE_CREATE: "knowledge:create",
  KNOWLEDGE_READ: "knowledge:read",
  KNOWLEDGE_UPDATE: "knowledge:update",
  KNOWLEDGE_DELETE: "knowledge:delete",

  AUDIT_READ: "audit:read",

  ANALYTICS_READ: "analytics:read",
});

export default PERMISSIONS;