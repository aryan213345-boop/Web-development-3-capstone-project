import jwt from "jsonwebtoken";
import Show from "../models/Show.js";
import { isValidSeat } from "../utils/seats.js";

const LOCK_MINUTES = 5;
const MAX_SEATS = 6;

const locks = new Map();
let io = null;

const roomName = (showId) => "show:" + showId;

const getShowLocks = (showId) => {
  if (!locks.has(showId)) {
    locks.set(showId, new Map());
  }
  return locks.get(showId);
};

const removeLock = (showId, seat) => {
  const showLocks = getShowLocks(showId);
  const lock = showLocks.get(seat);
  if (lock) {
    clearTimeout(lock.timer);
    showLocks.delete(seat);
  }
};

export const lockedByOther = (showId, seat, userId) => {
  const lock = getShowLocks(String(showId)).get(seat);
  return Boolean(lock) && lock.userId !== userId;
};

export const announceBooked = (showId, seats) => {
  const id = String(showId);
  seats.forEach((seat) => removeLock(id, seat));
  if (io) io.to(roomName(id)).emit("seat-booked", { seats });
};

export const announceFreed = (showId, seats) => {
  if (io) io.to(roomName(String(showId))).emit("seat-freed", { seats });
};

const expireLock = (showId, seat) => {
  const lock = getShowLocks(showId).get(seat);
  if (!lock) return;

  removeLock(showId, seat);
  io.to(roomName(showId)).emit("seat-unlocked", { seat });
  io.to(lock.socketId).emit("lock-expired", { seat });
};

export const setupSockets = (ioServer) => {
  io = ioServer;

  io.use((socket, next) => {
    try {
      const user = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      if (user.role !== "user") {
        return next(new Error("Only users can select seats"));
      }
      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Please login again"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("join-show", (showId) => {
      const id = String(showId);
      socket.join(roomName(id));

      const lockedByOthers = [];
      getShowLocks(id).forEach((lock, seat) => {
        if (lock.userId !== socket.user.id) {
          lockedByOthers.push(seat);
        }
      });
      socket.emit("locks", lockedByOthers);
    });

    socket.on("lock-seat", async ({ showId, seat } = {}, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};

      try {
        const id = String(showId);
        const show = await Show.findById(id).select("bookedSeats screen startTime");

        if (!show || show.startTime <= new Date()) {
          return reply({ ok: false, message: "This show is not available" });
        }

        if (!isValidSeat(show, seat)) {
          return reply({ ok: false, message: "Invalid seat" });
        }

        if (show.bookedSeats.includes(seat)) {
          return reply({ ok: false, message: "Seat is already booked" });
        }

        const showLocks = getShowLocks(id);
        const existing = showLocks.get(seat);

        if (existing && existing.userId !== socket.user.id) {
          return reply({ ok: false, message: "Someone else is selecting this seat" });
        }

        let myCount = 0;
        showLocks.forEach((lock) => {
          if (lock.userId === socket.user.id) myCount++;
        });

        if (!existing && myCount >= MAX_SEATS) {
          return reply({ ok: false, message: "You can select at most " + MAX_SEATS + " seats" });
        }

        if (existing) clearTimeout(existing.timer);

        const timer = setTimeout(() => expireLock(id, seat), LOCK_MINUTES * 60 * 1000);
        showLocks.set(seat, { userId: socket.user.id, socketId: socket.id, timer });

        socket.to(roomName(id)).emit("seat-locked", { seat });
        reply({ ok: true });
      } catch (error) {
        reply({ ok: false, message: "Could not select this seat" });
      }
    });

    socket.on("unlock-seat", ({ showId, seat } = {}) => {
      const id = String(showId);
      const lock = getShowLocks(id).get(seat);

      if (lock && lock.userId === socket.user.id) {
        removeLock(id, seat);
        socket.to(roomName(id)).emit("seat-unlocked", { seat });
      }
    });

    socket.on("disconnect", () => {
      locks.forEach((showLocks, showId) => {
        showLocks.forEach((lock, seat) => {
          if (lock.socketId === socket.id) {
            removeLock(showId, seat);
            io.to(roomName(showId)).emit("seat-unlocked", { seat });
          }
        });
      });
    });
  });
};
