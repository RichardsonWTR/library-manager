import React, { useEffect, useState } from "react";
import { Container, Typography, Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";

export default function Borrowings() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const fetchBorrowings = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/borrowings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBorrowings(res.data);
    } catch (err) {
      console.error("Failed to fetch borrowings", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBorrowings();
  }, []);

  const handleMarkAsReturned = async (id) => {
    try {
      await axios.patch(
        `http://localhost:5000/borrowings/${id}`,
        { returned_at: new Date().toISOString() },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      alert("Borrowing marked as returned");
      fetchBorrowings(); // refresh
    } catch (err) {
      console.error(err);
      alert("Failed to mark as returned");
    }
  };

  const columns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "user_id", headerName: "User ID", width: 100 },
    { field: "book_id", headerName: "Book ID", width: 100 },
    { field: "borrowed_at", headerName: "Borrowed At", width: 180 },
    { field: "returned_at", headerName: "Returned At", width: 180 },
    { field: "created_at", headerName: "Created At", width: 180 },
    { field: "updated_at", headerName: "Updated At", width: 180 },
    { field: "due_after", headerName: "Due After", width: 180 },
    {
      field: "actions",
      headerName: "Actions",
      width: 200,
      renderCell: (params) => {
        if (user.role === "librarian" && !params.row.returned_at) {
          return (
            <Button variant="contained" color="success" onClick={() => handleMarkAsReturned(params.row.id)}>
              Mark as returned
            </Button>
          );
        }
        return null;
      },
    },
  ];

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Borrowings
      </Typography>
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid
          rows={borrowings}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[5, 10, 25]}
          loading={loading}
          autoHeight
          getRowClassName={(params) => (params.row.due_after && new Date(params.row.due_after) < new Date() ? "row-overdue" : "")}
        />
      </div>
      <style>
        {`
          .row-overdue {
            background-color: #ffcccc;
          }
        `}
      </style>
    </Container>
  );
}
