import Ticket from "../models/ticketModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";
import {
  STATUS_TRANSITIONS,
} from "../constants/ticketStatus.js";

import mongoose from "mongoose";

import {
  createAuditLog,
} from "../services/auditLogService.js";

import {
  AUDIT_ACTIONS,
} from "../constants/audit.js";

export const assignTicketService = async ({
  organizationId,
  ticketId,
  assignedTo,
}) => {
  const member = await OrganizationMember.findOne({
    organizationId,
    userId: assignedTo,
    status: "active",
  });

  if (!member) {
    const error = new Error(
      "Assigned user is not an active organization member"
    );

    error.statusCode = 400;
    throw error;
  }

  const ticket = await Ticket.findOneAndUpdate(
    {
      _id: ticketId,
      organizationId,
      status: {
        $nin: ["resolved", "closed"],
      },
    },
    {
      $set: { assignedTo },
    },
    {
      new: true,
      runValidators: true,
    }
  ).populate("assignedTo", "name email");

  if (!ticket) {
    const error = new Error(
      "Ticket not found or ticket is already resolved or closed"
    );

    error.statusCode = 404;
    throw error;
  }

  return ticket;
};


export const unassignTicketService = async ({
  organizationId,
  ticketId,
}) => {
  const ticket = await Ticket.findOneAndUpdate(
    {
      _id: ticketId,
      organizationId,
    },
    {
      $set: { assignedTo: null },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!ticket) {
    const error = new Error("Ticket not found");
    error.statusCode = 404;
    throw error;
  }

  return ticket;
};


export const updateTicketStatusService = async ({
  organizationId,
  ticketId,
  status,
  requesterRole,
  actorId,
}) => {
  return mongoose.connection.transaction(
    async (session) => {
      const ticket = await Ticket.findOne({
        _id: ticketId,
        organizationId,
      }).session(session);

      if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
      }

      const previousStatus = ticket.status;

      const allowed =
        STATUS_TRANSITIONS[previousStatus] || [];

      if (!allowed.includes(status)) {
        const error = new Error(
          `Cannot change status from ${previousStatus} to ${status}`
        );

        error.statusCode = 400;
        throw error;
      }

      if (
        ["resolved", "closed"].includes(previousStatus) &&
        status === "in_progress" &&
        !["owner", "admin", "manager"].includes(requesterRole)
      ) {
        const error = new Error(
          "You cannot reopen this ticket"
        );

        error.statusCode = 403;
        throw error;
      }

      ticket.status = status;

      if (status === "resolved") {
        ticket.resolvedAt = new Date();
        ticket.closedAt = null;
      }

      if (status === "closed") {
        ticket.closedAt = new Date();
      }

      if (status === "in_progress") {
        ticket.resolvedAt = null;
        ticket.closedAt = null;
      }

      await ticket.save({ session });

      await createAuditLog(
        {
          organizationId,
          actorId,
          action: AUDIT_ACTIONS.TICKET_STATUS_UPDATED,
          resourceType: "Ticket",
          resourceId: ticket._id,
          metadata: {
            previousStatus,
            newStatus: status,
          },
        },
        session
      );

      return ticket;
    }
  );
};


export const updateTicketPriorityService = async ({
  organizationId,
  ticketId,
  priority,
  actorId,
}) => {
  return mongoose.connection.transaction(
    async (session) => {
      const ticket = await Ticket.findOne({
        _id: ticketId,
        organizationId,
      }).session(session);

      if (!ticket) {
        const error = new Error("Ticket not found");
        error.statusCode = 404;
        throw error;
      }

      const previousPriority = ticket.priority;

      ticket.priority = priority;

      await ticket.save({ session });

      await createAuditLog(
        {
          organizationId,
          actorId,
          action: AUDIT_ACTIONS.TICKET_PRIORITY_UPDATED,
          resourceType: "Ticket",
          resourceId: ticket._id,
          metadata: {
            previousPriority,
            newPriority: priority,
          },
        },
        session
      );

      return ticket;
    }
  );
};