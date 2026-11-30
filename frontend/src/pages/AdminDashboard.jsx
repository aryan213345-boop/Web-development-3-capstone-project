import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { get, del } from "../api.js";
import { formatTime } from "../format.js";
import CollectionReport from "../components/CollectionReport.jsx";

function AdminDashboard() {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setMovies(await get("/movies"));
      setShows(await get("/shows/mine"));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const deleteItem = async (path, question) => {
    if (window.confirm(question)) {
      setError("");
      try {
        await del(path);
        loadData();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div>
      <h2>Movies</h2>
      <p>
        <Link className="btn" to="/admin/movie/new">Add Movie</Link>
      </p>
      {error && <p className="error">{error}</p>}
      {movies.length === 0 && <p className="muted">No movies yet.</p>}

      {movies.map((m) => (
        <div className="card" key={m._id}>
          <h3>{m.title}</h3>
          <p className="muted">
            {m.genre} | {m.language} | {m.duration} min
          </p>
          <Link className="btn btn-light" to={"/admin/movie/" + m._id}>Edit</Link>{" "}
          <button
            className="btn btn-light"
            onClick={() => deleteItem("/movies/" + m._id, "Delete this movie?")}
          >
            Delete
          </button>
        </div>
      ))}

      <h2>All Shows</h2>
      {shows.length === 0 && <p className="muted">No shows scheduled.</p>}
      {shows.map((s) => (
        <div className="card" key={s._id}>
          <h3>{s.movie?.title}</h3>
          <p>
            {s.theatre.name}, {s.theatre.city} | {s.screen.name} | {formatTime(s.startTime)}
          </p>
          <p className="muted">
            Rs {s.price} | {s.bookedSeats.length} seats booked
          </p>
          <button
            className="btn btn-light"
            onClick={() => deleteItem("/shows/" + s._id, "Delete this show?")}
          >
            Delete
          </button>
        </div>
      ))}

      <CollectionReport />
    </div>
  );
}

export default AdminDashboard;
