
export const TICKET_STATUS = Object.freeze({
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  WAITING: "waiting",
  RESOLVED: "resolved",
  CLOSED: "closed",
});

export const TICKET_PRIORITY = [
  "low",
  "medium",
  "high",
  "urgent",
];

export const STATUS_TRANSITIONS = {
  open: ["in_progress", "pending", "resolved"],

  in_progress: ["pending", "resolved"],

  pending: ["in_progress", "resolved"],

  resolved: ["closed", "in_progress"],

  closed: ["in_progress"],
};

export const TICKET_STATUS_LIST = Object.freeze(
  Object.values(TICKET_STATUS)
);

export default TICKET_STATUS;
