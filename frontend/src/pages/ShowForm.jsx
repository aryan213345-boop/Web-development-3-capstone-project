import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get, post, put } from "../api.js";

const toLocalInput = (iso) => {
  const date = new Date(iso);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

function ShowForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [movies, setMovies] = useState([]);
  const [hasBookings, setHasBookings] = useState(false);
  const [form, setForm] = useState({
    movieId: "",
    theatreName: "",
    city: "",
    screenName: "",
    rows: 6,
    seatsPerRow: 10,
    startTime: "",
    price: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setMovies(await get("/movies"));

        if (id) {
          const show = await get("/shows/" + id);
          setHasBookings(show.bookedSeats.length > 0);
          setForm({
            movieId: show.movie._id,
            theatreName: show.theatre.name,
            city: show.theatre.city,
            screenName: show.screen.name,
            rows: show.screen.rows,
            seatsPerRow: show.screen.seatsPerRow,
            startTime: toLocalInput(show.startTime),
            price: show.price
          });
        }
      } catch (err) {
        setError(err.message);
      }
    };
    loadData();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.startTime) {
      setError("Show time is required");
      return;
    }

    const body = {
      movieId: form.movieId,
      theatre: { name: form.theatreName, city: form.city },
      screen: {
        name: form.screenName,
        rows: Number(form.rows),
        seatsPerRow: Number(form.seatsPerRow)
      },
      startTime: new Date(form.startTime).toISOString(),
      price: Number(form.price)
    };

    try {
      if (id) {
        await put("/shows/" + id, body);
      } else {
        await post("/shows", body);
      }
      navigate("/theatre");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>{id ? "Edit Show" : "Schedule a Show"}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Movie</label>
          <select name="movieId" value={form.movieId} onChange={handleChange} disabled={hasBookings}>
            <option value="">Choose a movie</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>{m.title}</option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Theatre name</label>
            <input name="theatreName" value={form.theatreName} onChange={handleChange} />
          </div>
          <div className="field">
            <label>City</label>
            <input name="city" value={form.city} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Screen name</label>
            <input name="screenName" value={form.screenName} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Rows (max 15)</label>
            <input type="number" name="rows" value={form.rows} onChange={handleChange} disabled={hasBookings} />
          </div>
          <div className="field">
            <label>Seats per row (max 20)</label>
            <input type="number" name="seatsPerRow" value={form.seatsPerRow} onChange={handleChange} disabled={hasBookings} />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Show time</label>
            <input type="datetime-local" name="startTime" value={form.startTime} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Price per seat (Rs)</label>
            <input type="number" name="price" value={form.price} onChange={handleChange} />
          </div>
        </div>
        {hasBookings && (
          <p className="muted">Movie and seat layout cannot be changed because seats are already booked.</p>
        )}
        <button className="btn" type="submit">Save Show</button>
      </form>
    </div>
  );
}

export default ShowForm;
