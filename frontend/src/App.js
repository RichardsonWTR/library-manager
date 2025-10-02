// App.js
import { Routes, Route, Link } from "react-router-dom";
import Register from "./pages/Register";
import "./App.css";

function App() {
  return (
    <>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/register">Register</Link>
      </nav>
      <Routes>
        <Route path="/" element={<div />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}

export default App;
