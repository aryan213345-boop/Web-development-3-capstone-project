import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { get, del } from "../api.js";
import { formatTime } from "../format.js";
import CollectionReport from "../components/CollectionReport.jsx";

function TheatreDashboard() {
  const [shows, setShows] = useState([]);
  const [error, setError] = useState("");

  const loadShows = async () => {
    try {
      setShows(await get("/shows/mine"));
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadShows();
  }, []);

  const deleteShow = async (id) => {
    if (window.confirm("Delete this show?")) {
      setError("");
      try {
        await del("/shows/" + id);
        loadShows();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div>
      <h2>My Shows</h2>
      <p>
        <Link className="btn" to="/theatre/show/new">Schedule a Show</Link>
      </p>
      {error && <p className="error">{error}</p>}
      {shows.length === 0 && <p className="muted">No shows scheduled yet.</p>}

      {shows.map((s) => (
        <div className="card" key={s._id}>
          <h3>{s.movie?.title}</h3>
          <p>
            {s.theatre.name}, {s.theatre.city} | {s.screen.name} ({s.screen.rows} x {s.screen.seatsPerRow} seats)
          </p>
          <p>
            {formatTime(s.startTime)} | Rs {s.price} | {s.bookedSeats.length} seats booked
          </p>
          <Link className="btn btn-light" to={"/theatre/show/" + s._id}>Edit</Link>{" "}
          <button className="btn btn-light" onClick={() => deleteShow(s._id)}>Delete</button>
        </div>
      ))}

      <CollectionReport />
    </div>
  );
}

export default TheatreDashboard;
