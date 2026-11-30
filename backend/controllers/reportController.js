import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import asyncHandler from "../middleware/asyncHandler.js";

export const getCollectionReport = asyncHandler(async (req, res) => {
  const match = { status: "booked" };

  if (req.user.role === "theatreAdmin") {
    match.theatreAdmin = new mongoose.Types.ObjectId(req.user.id);
  }

  const byMovie = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$movie",
        bookings: { $sum: 1 },
        tickets: { $sum: { $size: "$seats" } },
        revenue: { $sum: "$totalAmount" }
      }
    },
    { $lookup: { from: "movies", localField: "_id", foreignField: "_id", as: "movie" } },
    { $unwind: "$movie" },
    {
      $project: {
        _id: 0,
        movieId: "$_id",
        title: "$movie.title",
        bookings: 1,
        tickets: 1,
        revenue: 1
      }
    },
    { $sort: { revenue: -1 } }
  ]);

  const byShow = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$show",
        tickets: { $sum: { $size: "$seats" } },
        revenue: { $sum: "$totalAmount" }
      }
    },
    { $lookup: { from: "shows", localField: "_id", foreignField: "_id", as: "show" } },
    { $unwind: "$show" },
    { $lookup: { from: "movies", localField: "show.movie", foreignField: "_id", as: "movie" } },
    { $unwind: "$movie" },
    {
      $project: {
        _id: 0,
        showId: "$_id",
        movie: "$movie.title",
        theatre: "$show.theatre.name",
        city: "$show.theatre.city",
        screen: "$show.screen.name",
        startTime: "$show.startTime",
        tickets: 1,
        revenue: 1
      }
    },
    { $sort: { startTime: -1 } }
  ]);

  res.json({ byMovie, byShow });
});
