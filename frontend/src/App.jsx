import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import MovieDetails from "./pages/MovieDetails.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Book from "./pages/Book.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import TheatreDashboard from "./pages/TheatreDashboard.jsx";
import ShowForm from "./pages/ShowForm.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import MovieForm from "./pages/MovieForm.jsx";

const guard = (roles, page) => <ProtectedRoute roles={roles}>{page}</ProtectedRoute>;

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <div className="container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movie/:id" element={<MovieDetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/book/:showId" element={guard(["user"], <Book />)} />
            <Route path="/bookings" element={guard(["user"], <MyBookings />)} />
            <Route path="/theatre" element={guard(["theatreAdmin"], <TheatreDashboard />)} />
            <Route path="/theatre/show/new" element={guard(["theatreAdmin"], <ShowForm />)} />
            <Route path="/theatre/show/:id" element={guard(["theatreAdmin"], <ShowForm />)} />
            <Route path="/admin" element={guard(["superAdmin"], <AdminDashboard />)} />
            <Route path="/admin/movie/new" element={guard(["superAdmin"], <MovieForm />)} />
            <Route path="/admin/movie/:id" element={guard(["superAdmin"], <MovieForm />)} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
