// App.js
import { Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Books from "./pages/Books";
import Borrowings from "./pages/Borrowings";
import BookFormPage from "./pages/BookFormPage";
import "./App.css";

function App() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <>
      <nav>
        <Link to="/">Home</Link>
        {!user && (
          <>
            <Link to="/register">Register</Link>
            <Link to="/login">Login</Link>
          </>
        )}
        <Link to="/books">Books</Link>
        <Link to="/borrowings">Borrowings</Link>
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
      </Routes>
    </>
  );
}

export default App;
