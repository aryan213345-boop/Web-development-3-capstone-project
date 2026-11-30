import Show from "../models/Show.js";
import Movie from "../models/Movie.js";
import Booking from "../models/Booking.js";
import asyncHandler from "../middleware/asyncHandler.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getShows = asyncHandler(async (req, res) => {
  const { movieId, city, date } = req.query;
  const now = new Date();
  const filter = { startTime: { $gte: now } };

  if (movieId) filter.movie = movieId;
  if (city) filter["theatre.city"] = new RegExp(escapeRegex(city), "i");

  if (date) {
    const start = new Date(date + "T00:00:00");
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.startTime = { $gte: start > now ? start : now, $lt: end };
  }

  const shows = await Show.find(filter)
    .populate("movie", "title poster duration")
    .sort({ startTime: 1 });

  res.json(shows);
});

export const getMyShows = asyncHandler(async (req, res) => {
  const filter = req.user.role === "theatreAdmin" ? { theatreAdmin: req.user.id } : {};

  const shows = await Show.find(filter)
    .populate("movie", "title")
    .sort({ startTime: -1 });

  res.json(shows);
});

export const getShow = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id).populate("movie");

  if (!show) {
    res.status(404);
    throw new Error("Show not found");
  }

  res.json(show);
});

export const createShow = asyncHandler(async (req, res) => {
  const { movieId, theatre, screen, startTime, price } = req.body;

  if (!theatre || !screen) {
    res.status(400);
    throw new Error("Theatre and screen details are required");
  }

  const movie = await Movie.findById(movieId);
  if (!movie) {
    res.status(400);
    throw new Error("Please choose a valid movie");
  }

  if (new Date(startTime) <= new Date()) {
    res.status(400);
    throw new Error("Show time must be in the future");
  }

  const show = await Show.create({
    movie: movieId,
    theatre: { name: theatre.name, city: theatre.city },
    screen: { name: screen.name, rows: screen.rows, seatsPerRow: screen.seatsPerRow },
    startTime,
    price,
    theatreAdmin: req.user.id
  });

  res.status(201).json(show);
});

const findOwnShow = async (req, res) => {
  const show = await Show.findById(req.params.id);

  if (!show) {
    res.status(404);
    throw new Error("Show not found");
  }

  if (req.user.role === "theatreAdmin" && show.theatreAdmin.toString() !== req.user.id) {
    res.status(403);
    throw new Error("This is not your show");
  }

  return show;
};

export const updateShow = asyncHandler(async (req, res) => {
  const show = await findOwnShow(req, res);
  const { movieId, theatre, screen, startTime, price } = req.body;
  const hasBookings = show.bookedSeats.length > 0;

  if (movieId && movieId !== show.movie.toString()) {
    if (hasBookings) {
      res.status(400);
      throw new Error("Cannot change the movie once seats are booked");
    }
    const movie = await Movie.findById(movieId);
    if (!movie) {
      res.status(400);
      throw new Error("Please choose a valid movie");
    }
    show.movie = movieId;
  }

  if (theatre) {
    show.theatre.name = theatre.name ?? show.theatre.name;
    show.theatre.city = theatre.city ?? show.theatre.city;
  }

  if (screen) {
    const layoutChanged =
      (screen.rows !== undefined && Number(screen.rows) !== show.screen.rows) ||
      (screen.seatsPerRow !== undefined && Number(screen.seatsPerRow) !== show.screen.seatsPerRow);

    if (layoutChanged && hasBookings) {
      res.status(400);
      throw new Error("Cannot change the seat layout once seats are booked");
    }

    show.screen.name = screen.name ?? show.screen.name;
    show.screen.rows = screen.rows ?? show.screen.rows;
    show.screen.seatsPerRow = screen.seatsPerRow ?? show.screen.seatsPerRow;
  }

  show.startTime = startTime ?? show.startTime;
  show.price = price ?? show.price;

  await show.save();
  res.json(show);
});

export const deleteShow = asyncHandler(async (req, res) => {
  const show = await findOwnShow(req, res);

  if (show.bookedSeats.length > 0) {
    res.status(400);
    throw new Error("Cannot delete a show that has booked seats");
  }

  await Booking.deleteMany({ show: show._id });
  await show.deleteOne();

  res.json({ message: "Show deleted" });
});
