export const isValidSeat = (show, seat) => {
  if (typeof seat !== "string") return false;

  const match = /^([A-Z])([1-9][0-9]?)$/.exec(seat);
  if (!match) return false;

  const row = match[1].charCodeAt(0) - 65;
  const number = Number(match[2]);

  return row < show.screen.rows && number <= show.screen.seatsPerRow;
};
