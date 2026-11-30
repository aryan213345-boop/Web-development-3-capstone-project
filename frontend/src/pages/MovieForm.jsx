import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { get, post, put } from "../api.js";
import { GENRES } from "../format.js";

function MovieForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({
    title: "",
    description: "",
    genre: GENRES[0],
    language: "",
    duration: "",
    poster: "",
    releaseDate: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (id) {
      const loadMovie = async () => {
        try {
          const movie = await get("/movies/" + id);
          setForm({
            title: movie.title,
            description: movie.description,
            genre: movie.genre,
            language: movie.language,
            duration: movie.duration,
            poster: movie.poster,
            releaseDate: movie.releaseDate ? movie.releaseDate.slice(0, 10) : ""
          });
        } catch (err) {
          setError(err.message);
        }
      };
      loadMovie();
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const body = {
      ...form,
      duration: Number(form.duration),
      releaseDate: form.releaseDate || undefined
    };

    try {
      if (id) {
        await put("/movies/" + id, body);
      } else {
        await post("/movies", body);
      }
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>{id ? "Edit Movie" : "Add Movie"}</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Title</label>
          <input name="title" value={form.title} onChange={handleChange} />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea name="description" rows="3" value={form.description} onChange={handleChange} />
        </div>
        <div className="form-row">
          <div className="field">
            <label>Genre</label>
            <select name="genre" value={form.genre} onChange={handleChange}>
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Language</label>
            <input name="language" value={form.language} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Duration (minutes)</label>
            <input type="number" name="duration" value={form.duration} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label>Release date</label>
            <input type="date" name="releaseDate" value={form.releaseDate} onChange={handleChange} />
          </div>
          <div className="field">
            <label>Poster image URL</label>
            <input name="poster" value={form.poster} onChange={handleChange} />
          </div>
        </div>
        <button className="btn" type="submit">Save Movie</button>
      </form>
    </div>
  );
}

export default MovieForm;
