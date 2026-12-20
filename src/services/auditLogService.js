import AuditLog from "../models/auditLogModel.js";

export const createAuditLog = async ({
  organizationId,
  actorId,
  action,
  resourceType,
  resourceId,
  metadata = {},
}) => {
  return AuditLog.create({
    organizationId,
    actorId,
    action,
    resourceType,
    resourceId,
    metadata,
  });
};