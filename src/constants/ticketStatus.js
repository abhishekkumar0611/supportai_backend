
export const TICKET_STATUS = Object.freeze({
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  WAITING: "waiting",
  RESOLVED: "resolved",
  CLOSED: "closed",
});

export const TICKET_STATUS_LIST = Object.freeze(
  Object.values(TICKET_STATUS)
);

export default TICKET_STATUS;
