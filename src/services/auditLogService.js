import AuditLog from "../models/auditLogModel.js";

export const createAuditLog = async (
  {
    organizationId,
    actorId,
    action,
    resourceType,
    resourceId,
    metadata = {},
  },
  session = null
) => {
  const [log] = await AuditLog.create(
    [
      {
        organizationId,
        actorId,
        action,
        resourceType,
        resourceId,
        metadata,
      },
    ],
    { session }
  );

  return log;
};

export const getAuditLogsService = async ({
  organizationId,
  page = 1,
  limit = 20,
  action,
}) => {
  const filter = { organizationId };

  if (action) {
    filter.action = action;
  }

  const skip = (page - 1) * limit;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("actorId", "name email")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    AuditLog.countDocuments(filter),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};