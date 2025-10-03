// App.js
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Books from "./pages/Books";
import Borrowings from "./pages/Borrowings";
import BookFormPage from "./pages/BookFormPage";
import DashboardPage from "./pages/DashboardPage";
import axios from "axios";
import "./App.css";

function App() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await axios.delete("/logout");
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("jwt");
      // redirect using router
      navigate("/login");
    }
  };

  return (
    <>
      <nav>
        {!user && (
          <>
            <Link to="/register">Register</Link>
            <Link to="/login">Login</Link>
          </>
        )}

        {user && (
          <>
            <Link to="/">Home</Link>
            <Link to="/books">Books</Link>
            <Link to="/borrowings">Borrowings</Link>
            <Link to="/dashboard">Dashboard</Link>
            <a href="#" onClick={handleLogout}>
              Logout
            </a>
          </>
        )}
      </nav>
      <main>{user && <h3>Welcome, {user.name}!</h3>}</main>
      <Routes>
        <Route path="/" element={<div />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/books" element={<Books />} />
        <Route path="/books/new" element={<BookFormPage />} />
        <Route path="/books/:id" element={<BookFormPage />} />
        <Route path="/borrowings" element={<Borrowings />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </>
  );
}

export default App;
