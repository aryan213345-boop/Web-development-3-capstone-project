import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { get } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatTime } from "../format.js";

function MovieDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [city, setCity] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  const loadShows = async () => {
    try {
      const query = new URLSearchParams({ movieId: id, city, date }).toString();
      setShows(await get("/shows?" + query));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const loadMovie = async () => {
      try {
        setMovie(await get("/movies/" + id));
      } catch (err) {
        setError(err.message);
      }
    };
    loadMovie();
    loadShows();
  }, [id]);

  const handleFilter = (e) => {
    e.preventDefault();
    loadShows();
  };

  if (!movie) {
    return error ? <p className="error">{error}</p> : <p>Loading...</p>;
  }

  return (
    <div>
      <div className="movie-header">
        {movie.poster ? (
          <img className="poster" src={movie.poster} alt={movie.title} />
        ) : (
          <div className="poster poster-empty">{movie.title.charAt(0)}</div>
        )}
        <div>
          <h2 style={{ marginTop: 0 }}>{movie.title}</h2>
          <p>
            <span className="tag">{movie.genre}</span>
            <span className="tag">{movie.language}</span>
            <span className="tag">{movie.duration} min</span>
          </p>
          <p>{movie.description}</p>
        </div>
      </div>

      <h2>Shows</h2>
      <form className="filters" onSubmit={handleFilter}>
        <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn" type="submit">Filter</button>
      </form>

      {error && <p className="error">{error}</p>}
      {shows.length === 0 && <p className="muted">No upcoming shows found.</p>}

      {shows.map((s) => {
        const total = s.screen.rows * s.screen.seatsPerRow;
        const left = total - s.bookedSeats.length;
        return (
          <div className="card" key={s._id}>
            <h3>
              {s.theatre.name}, {s.theatre.city}
            </h3>
            <p>
              {s.screen.name} | {formatTime(s.startTime)} | Rs {s.price} per seat
            </p>
            <p className="muted">{left} of {total} seats left</p>
            {user && user.role === "user" && left > 0 && (
              <Link className="btn" to={"/book/" + s._id}>Select Seats</Link>
            )}
            {user && user.role === "user" && left === 0 && <span className="tag tag-cancelled">Sold out</span>}
            {!user && (
              <p>
                <Link to="/login">Login</Link> to book tickets.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MovieDetails;
