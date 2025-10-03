// App.js
import { Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Books from "./pages/Books";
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
      </nav>
      <main>{user && <h3>Welcome, {user.name}!</h3>}</main>
      <Routes>
        <Route path="/" element={<div />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/books" element={<Books />} />
      </Routes>
    </>
  );
}

export default App;
