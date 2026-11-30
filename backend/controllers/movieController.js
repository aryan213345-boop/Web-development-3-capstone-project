import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import asyncHandler from "../middleware/asyncHandler.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getMovies = asyncHandler(async (req, res) => {
  const { search, genre } = req.query;
  const filter = {};

  if (search) filter.title = new RegExp(escapeRegex(search), "i");
  if (genre) filter.genre = new RegExp("^" + escapeRegex(genre) + "$", "i");

  const movies = await Movie.find(filter).sort({ createdAt: -1 });
  res.json(movies);
});

export const getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error("Movie not found");
  }

  res.json(movie);
});

export const createMovie = asyncHandler(async (req, res) => {
  const { title, description, genre, language, duration, poster, releaseDate } = req.body;

  const movie = await Movie.create({
    title,
    description,
    genre,
    language,
    duration,
    poster,
    releaseDate
  });

  res.status(201).json(movie);
});

export const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error("Movie not found");
  }

  const fields = ["title", "description", "genre", "language", "duration", "poster", "releaseDate"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      movie[field] = req.body[field];
    }
  });

  await movie.save();
  res.json(movie);
});

export const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error("Movie not found");
  }

  const hasShows = await Show.exists({ movie: movie._id });
  if (hasShows) {
    res.status(400);
    throw new Error("This movie still has shows scheduled");
  }

  await movie.deleteOne();
  res.json({ message: "Movie deleted" });
});
