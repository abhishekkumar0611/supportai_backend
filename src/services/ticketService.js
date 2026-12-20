import Ticket from "../models/ticketModel.js";
import OrganizationMember from "../models/organizationMemberModel.js";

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