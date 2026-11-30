import crypto from "crypto";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { isValidSeat } from "../utils/seats.js";
import { lockedByOther, announceBooked, announceFreed } from "../sockets/seatSocket.js";

const MAX_SEATS = 6;
const CANCEL_BEFORE_MINUTES = 60;

export const createBooking = asyncHandler(async (req, res) => {
  const { showId, seats } = req.body;

  if (!Array.isArray(seats) || seats.length === 0) {
    res.status(400);
    throw new Error("Please select at least one seat");
  }

  if (seats.length > MAX_SEATS) {
    res.status(400);
    throw new Error("You can book at most " + MAX_SEATS + " seats at a time");
  }

  if (new Set(seats).size !== seats.length) {
    res.status(400);
    throw new Error("Duplicate seats selected");
  }

  const show = await Show.findById(showId);
  if (!show) {
    res.status(404);
    throw new Error("Show not found");
  }

  if (show.startTime <= new Date()) {
    res.status(400);
    throw new Error("This show has already started");
  }

  for (const seat of seats) {
    if (!isValidSeat(show, seat)) {
      res.status(400);
      throw new Error("Invalid seat: " + seat);
    }
    if (lockedByOther(showId, seat, req.user.id)) {
      res.status(409);
      throw new Error("Seat " + seat + " is being selected by someone else");
    }
  }

  const updated = await Show.findOneAndUpdate(
    { _id: showId, bookedSeats: { $nin: seats } },
    { $push: { bookedSeats: { $each: seats } } }
  );

  if (!updated) {
    res.status(409);
    throw new Error("One or more seats were just booked by someone else");
  }

  let booking;
  try {
    booking = await Booking.create({
      user: req.user.id,
      show: show._id,
      movie: show.movie,
      theatreAdmin: show.theatreAdmin,
      seats,
      totalAmount: show.price * seats.length,
      ticketCode: "MT-" + crypto.randomBytes(4).toString("hex").toUpperCase()
    });
  } catch (error) {
    await Show.updateOne({ _id: showId }, { $pull: { bookedSeats: { $in: seats } } });
    throw error;
  }

  announceBooked(showId, seats);
  res.status(201).json(booking);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id })
    .populate("movie", "title poster")
    .populate("show", "theatre screen startTime")
    .sort({ createdAt: -1 });

  res.json(bookings);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate("show", "startTime");

  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  if (booking.user.toString() !== req.user.id) {
    res.status(403);
    throw new Error("This is not your booking");
  }

  if (booking.status === "cancelled") {
    res.status(400);
    throw new Error("Booking is already cancelled");
  }

  const minutesLeft = (booking.show.startTime - new Date()) / 60000;
  if (minutesLeft < CANCEL_BEFORE_MINUTES) {
    res.status(400);
    throw new Error("Bookings can be cancelled up to " + CANCEL_BEFORE_MINUTES + " minutes before the show");
  }

  await Show.updateOne(
    { _id: booking.show._id },
    { $pull: { bookedSeats: { $in: booking.seats } } }
  );

  booking.status = "cancelled";
  await booking.save();

  announceFreed(booking.show._id, booking.seats);
  res.json(booking);
});
