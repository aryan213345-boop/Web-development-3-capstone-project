import { useState, useEffect } from "react";
import { get } from "../api.js";
import { GENRES } from "../format.js";
import MovieCard from "../components/MovieCard.jsx";

function Home() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadMovies = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ search, genre }).toString();
      setMovies(await get("/movies?" + query));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    loadMovies();
  };

  const clearFilters = () => {
    setSearch("");
    setGenre("");
    setLoading(true);

    get("/movies")
      .then((results) => {
        setMovies(results);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT GREAT NIGHT OUT</span>
          <h1>Make room for<br /><span>a little movie magic.</span></h1>
          <p>Find a story you love, pick your seats, and let the big screen do the rest.</p>
          <a className="btn hero-cta" href="#movie-collection">Explore movies</a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit"><span>MT</span></div>
          <span className="hero-spark hero-spark-one" />
          <span className="hero-spark hero-spark-two" />
        </div>
        <div className="hero-note"><span>01</span> STORIES BEGIN HERE</div>
      </section>

      <section className="catalog-section" id="movie-collection">
        <div className="catalog-heading">
          <div>
            <span className="section-kicker">THE BIG SCREEN LINEUP</span>
            <h2>Find your next favorite</h2>
          </div>
          {!loading && <span className="movie-count">{movies.length} {movies.length === 1 ? "movie" : "movies"}</span>}
        </div>

        <form className="filters home-filters" onSubmit={handleSearch}>
          <label className="search-field">
            <span className="search-icon" aria-hidden="true" />
            <input
              aria-label="Search movies by title"
              placeholder="Search movies by title"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="genre-field">
            <span className="visually-hidden">Filter by genre</span>
            <select value={genre} onChange={(event) => setGenre(event.target.value)}>
              <option value="">All genres</option>
              {GENRES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <button className="btn" type="submit">Search movies</button>
          {(search || genre) && (
            <button className="btn btn-light clear-filters" type="button" onClick={clearFilters}>
              Clear
            </button>
          )}
        </form>

        {error && <p className="error home-message" role="alert">{error}</p>}
        {loading && <p className="muted home-message" role="status">Finding the latest movies...</p>}
        {!loading && movies.length === 0 && !error && (
          <div className="empty-state">
            <strong>No movies found just yet.</strong>
            <p>Try a different title or choose another genre.</p>
          </div>
        )}

        <div className="movie-grid">
          {movies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
