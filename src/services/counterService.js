import Counter from "../models/counterModel.js";

export const getNextTicketNumber = async (organizationId) => {
  const counter = await Counter.findOneAndUpdate(
    {
      organizationId,
      name: "ticket",
    },
    {
      $inc: { sequence: 1 },
    },
    {
      new: true,
      upsert: true,
    }
  );

  return counter.sequence;
};