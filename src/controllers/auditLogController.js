import {
  getAuditLogsService,
} from "../services/auditLogService.js";

export const getAuditLogs = async (
  req,
  res,
  next
) => {
  try {
    const query = res.locals.validated.query;

    const result = await getAuditLogsService({
      organizationId: req.params.organizationId,
      page: query.page,
      limit: query.limit,
      action: query.action,
    });

    return res.status(200).json({
      success: true,
      message: "Audit logs fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};