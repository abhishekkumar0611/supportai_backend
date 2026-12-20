import {
  createTicketService,
} from "../services/ticket.service.js";

export const createTicket = async (req, res, next) => {
  try {
    const ticket = await createTicketService({
      organizationId: req.params.organizationId,
      userId: req.user.id,
      data: req.body,
    });

    return res.status(201).json({
      success: true,
      message: "Ticket created successfully",
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

