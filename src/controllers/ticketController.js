import {
  assignTicketService, unassignTicketService
} from "../services/ticketService.js";

import {
  updateTicketStatusService,
  updateTicketPriorityService,
} from "../services/ticketService.js";

export const assignTicket = async (req, res, next) => {
  try {
    const { organizationId, ticketId } = req.params;
    const { assignedTo } = req.body;

    const ticket = await assignTicketService({
      organizationId,
      ticketId,
      assignedTo,
    });

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};


export const unassignTicket = async (req, res, next) => {
  try {
    const { organizationId, ticketId } = req.params;

    const ticket = await unassignTicketService({
      organizationId,
      ticketId,
    });

    return res.status(200).json({
      success: true,
      message: "Ticket unassigned successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTicketStatus = async (
  req,
  res,
  next
) => {
  try {
    const ticket = await updateTicketStatusService({
      organizationId: req.params.organizationId,
      ticketId: req.params.ticketId,
      status: req.body.status,
      requesterRole: req.organizationMember.role,
      actorId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Ticket status updated successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};


export const updateTicketPriority = async (
  req,
  res,
  next
) => {
  try {
    const ticket = await updateTicketPriorityService({
      organizationId: req.params.organizationId,
      ticketId: req.params.ticketId,
      priority: req.body.priority,
      actorId: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Ticket priority updated successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};