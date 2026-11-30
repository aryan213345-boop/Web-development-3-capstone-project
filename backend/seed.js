import dotenv from "dotenv";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Movie from "./models/Movie.js";
import Show from "./models/Show.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  let superAdmin = await User.findOne({ role: "superAdmin" });
  if (!superAdmin) {
    superAdmin = await User.create({
      name: "Super Admin",
      email: process.env.ADMIN_EMAIL || "superadmin@movietime.com",
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10),
      role: "superAdmin"
    });
  }

  let theatreAdmin = await User.findOne({ role: "theatreAdmin" });
  if (!theatreAdmin) {
    theatreAdmin = await User.create({
      name: "Theatre Admin",
      email: "theatre@movietime.com",
      password: await bcrypt.hash("theatre123", 10),
      role: "theatreAdmin"
    });
  }

  const movieData = [
    { title: "Midnight Express", genre: "Thriller", language: "English", duration: 128, description: "A night train, a stolen briefcase and a passenger list that keeps changing." },
    { title: "The Last Monsoon", genre: "Drama", language: "Hindi", duration: 142, description: "A family in a small town waits out the last rains before the old house is sold." },
    { title: "Code Red", genre: "Action", language: "English", duration: 115, description: "A bomb squad has one hour to clear a crowded stadium." },
    { title: "Laughing Gas", genre: "Comedy", language: "Hindi", duration: 120, description: "Three cousins, one dentist clinic and a very bad business plan." },
    { title: "Paper Moons", genre: "Romance", language: "English", duration: 108, description: "Two strangers trade handwritten letters while rebuilding a seaside bookshop." },
    { title: "Wildwood Signal", genre: "Thriller", language: "English", duration: 121, description: "A forest ranger follows a mysterious radio signal deep into the hills." },
    { title: "Orbit Nine", genre: "Sci-Fi", language: "English", duration: 134, description: "A repair crew aboard a quiet space station receives a message from Earth." },
    { title: "The Glass Garden", genre: "Drama", language: "Hindi", duration: 116, description: "A young botanist returns home to save her grandmother's rooftop garden." },
    { title: "Little Comet", genre: "Animation", language: "English", duration: 96, description: "A curious young comet races across the galaxy to find its constellation." },
    { title: "Blackwater Hollow", genre: "Horror", language: "Hindi", duration: 110, description: "A group of friends uncover the story behind a village that vanishes at dusk." }
  ];

  const movies = [];
  for (const data of movieData) {
    let movie = await Movie.findOne({ title: data.title });
    if (!movie) {
      movie = await Movie.create(data);
    }
    movies.push(movie);
  }

  const makeTime = (days, hour) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return date;
  };

  const layout = { rows: 6, seatsPerRow: 10 };

  const showPlans = [
    [0, "PVR Ambience", "Gurgaon", "Screen 1", 1, 18, 280],
    [0, "PVR Ambience", "Gurgaon", "Screen 1", 2, 21, 280],
    [1, "Cinepolis DLF", "Gurgaon", "Screen 2", 1, 15, 220],
    [2, "Wave Cinemas", "Sohna", "Screen 1", 1, 19, 180],
    [2, "PVR Ambience", "Gurgaon", "Screen 3", 3, 20, 300],
    [3, "Wave Cinemas", "Sohna", "Screen 2", 2, 17, 180],
    [4, "PVR Ambience", "Gurgaon", "Screen 2", 1, 16, 240],
    [5, "Cinepolis DLF", "Gurgaon", "Screen 1", 1, 20, 260],
    [6, "PVR Ambience", "Gurgaon", "Screen 3", 2, 19, 300],
    [7, "Wave Cinemas", "Sohna", "Screen 1", 2, 18, 190],
    [8, "Cinepolis DLF", "Gurgaon", "Screen 2", 3, 15, 220],
    [9, "PVR Ambience", "Gurgaon", "Screen 1", 3, 21, 280]
  ];

  const existingShowMovieIds = new Set((await Show.distinct("movie")).map(String));
  const plansByMovie = new Map();
  for (const plan of showPlans) {
    const movieIndex = plan[0];
    if (!plansByMovie.has(movieIndex)) plansByMovie.set(movieIndex, []);
    plansByMovie.get(movieIndex).push(plan);
  }

  let showsAdded = 0;
  for (const [movieIndex, plans] of plansByMovie) {
    if (existingShowMovieIds.has(String(movies[movieIndex]._id))) continue;

    for (const [, theatre, city, screen, days, hour, price] of plans) {
      await Show.create({
        movie: movies[movieIndex]._id,
        theatre: { name: theatre, city },
        screen: { name: screen, ...layout },
        startTime: makeTime(days, hour),
        price,
        theatreAdmin: theatreAdmin._id
      });
      showsAdded += 1;
    }
  }

  console.log("Super admin: " + superAdmin.email);
  console.log("Theatre admin: theatre@movietime.com / theatre123");
  console.log("Seeded " + movies.length + " movies and added " + showsAdded + " shows");
};

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
