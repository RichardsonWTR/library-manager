import React, { useEffect, useState } from "react";
import { Button, Container, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";

export default function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await axios.get("http://localhost:5000/books", {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        setBooks(response.data);
      } catch (err) {
        console.error("Error fetching books:", err);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [token]);

  const handleBorrow = async (bookId) => {
    const user = JSON.parse(localStorage.getItem("user"));
    try {
      await axios.post(
        "http://localhost:5000/borrowings",
        {
          book_id: bookId,
          user_id: user.id,
          borrowed_at: Date.now(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      alert("Book borrowed successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to borrow book");
    }
  };

  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "title", headerName: "Title", flex: 1 },
    { field: "author", headerName: "Author", flex: 1 },
    { field: "genre", headerName: "Genre", flex: 1 },
    { field: "isbn", headerName: "ISBN", flex: 1 },
    { field: "total_copies", headerName: "Total Copies", type: "number", flex: 0.5 },
    { field: "created_at", headerName: "Created At", flex: 1 },
    { field: "updated_at", headerName: "Updated At", flex: 1 },
    {
      field: "actions",
      headerName: "Actions",
      width: 150,
      renderCell: (params) => (
        <Button variant="contained" color="primary" onClick={() => handleBorrow(params.row.id)}>
          Borrow
        </Button>
      ),
    },
  ];

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Books
      </Typography>
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid rows={books} columns={columns} pageSize={10} rowsPerPageOptions={[5, 10, 25]} loading={loading} autoHeight />
      </div>
    </Container>
  );
}
