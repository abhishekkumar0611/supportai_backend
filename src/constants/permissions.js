
export const PERMISSIONS = Object.freeze({
  // Organization
  ORGANIZATION_READ: "organization:read",
  ORGANIZATION_UPDATE: "organization:update",
  ORGANIZATION_DELETE: "organization:delete",

  // Team
  TEAM_READ: "team:read",
  TEAM_INVITE: "team:invite",
  TEAM_UPDATE: "team:update",
  TEAM_REMOVE: "team:remove",

  // Customers
  CUSTOMER_READ: "customer:read",
  CUSTOMER_CREATE: "customer:create",
  CUSTOMER_UPDATE: "customer:update",
  CUSTOMER_DELETE: "customer:delete",

  // Tickets
  TICKET_READ: "ticket:read",
  TICKET_CREATE: "ticket:create",
  TICKET_UPDATE: "ticket:update",
  TICKET_ASSIGN: "ticket:assign",
  TICKET_DELETE: "ticket:delete",

  // Conversations
  CONVERSATION_READ: "conversation:read",
  CONVERSATION_REPLY: "conversation:reply",

  // Knowledge base
  KNOWLEDGE_READ: "knowledge:read",
  KNOWLEDGE_CREATE: "knowledge:create",
  KNOWLEDGE_UPDATE: "knowledge:update",
  KNOWLEDGE_DELETE: "knowledge:delete",

  // AI
  AI_CONFIGURE: "ai:configure",
  AI_USE: "ai:use",

  // Analytics
  ANALYTICS_READ: "analytics:read",

  // Billing
  BILLING_READ: "billing:read",
  BILLING_MANAGE: "billing:manage",
});

export default PERMISSIONS;
