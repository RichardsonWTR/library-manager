import React from "react";
import { Container, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [borrowedBooks, setBorrowedBooks] = useState([]);

  useEffect(() => {
    let mounted = true;

    async function fetchData() {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/dashboard", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!mounted) return;
        setBorrowedBooks(res.data.borrowed_books || []);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  const columns = [
    { field: "id", headerName: "ID", width: 80 },
    { field: "title", headerName: "Title", flex: 1 },
    { field: "author", headerName: "Author", width: 200 },
    {
      field: "borrowed_at",
      headerName: "Borrowed At",
      width: 180,
      valueFormatter: (value) => (value ? new Date(value).toLocaleDateString() : ""),
    },
    {
      field: "due_date",
      headerName: "Due Date",
      width: 160,
      valueFormatter: (value) => (value ? new Date(value).toLocaleDateString() : ""),
    },
    {
      field: "returned_at",
      headerName: "Returned At",
      width: 180,
      valueFormatter: (value) => (value ? new Date(value).toLocaleString() : ""),
    },
    {
      field: "overdue",
      headerName: "Overdue",
      width: 110,
      valueGetter: (value) => {
        return value ? "Yes" : "No";
      },
    },
  ];

  const rows = borrowedBooks.map((b) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    borrowed_at: b.borrowed_at,
    due_date: b.due_date,
    returned_at: b.returned_at,
    overdue: b.overdue,
  }));

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Dashboard
      </Typography>
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid rows={rows} columns={columns} pageSize={10} rowsPerPageOptions={[5, 10, 25]} loading={loading} autoHeight />
      </div>
    </Container>
  );
}
