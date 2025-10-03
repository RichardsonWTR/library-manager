import React from "react";
import { Container, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [membersWithOverdue, setMembersWithOverdue] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || "null");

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
        setMembersWithOverdue(res.data.members_with_overdue || []);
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

  const memberColumns = [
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

  const librarianColumns = [
    { field: "id", headerName: "ID", width: 70 },
    { field: "name", headerName: "Member Name", flex: 1 },
    { field: "email", headerName: "Email", width: 200 },
    {
      field: "book_title",
      headerName: "Book Title",
      flex: 1,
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

  const membersWithOverdueRows = membersWithOverdue.map((m) => ({
    id: m.id,
    name: m.name,
    email: m.email,
    book: m.book,
    book_id: m.book?.id,
    book_title: m.book?.title,
  }));

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Dashboard
      </Typography>
      <div style={{ height: 500, width: "100%" }}>
        {user.role == "member" && (
          <>
            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
              Borrowings
            </Typography>
            <DataGrid
              rows={rows}
              columns={memberColumns}
              pageSize={10}
              rowsPerPageOptions={[5, 10, 25]}
              loading={loading}
              autoHeight
            />
          </>
        )}
        {user.role == "librarian" && (
          <>
            <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
              Members with overdue books
            </Typography>
            <DataGrid
              rows={membersWithOverdueRows}
              columns={librarianColumns}
              pageSize={10}
              rowsPerPageOptions={[5, 10, 25]}
              loading={loading}
              autoHeight
            />
          </>
        )}
      </div>
    </Container>
  );
}
