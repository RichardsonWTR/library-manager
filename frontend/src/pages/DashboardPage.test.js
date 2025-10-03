import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import DashboardPage from "./DashboardPage";

jest.mock("axios");

describe("DashboardPage (member view)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("token", "fake-jwt-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "member" }));
  });

  it("renders the dashboard heading and DataGrid placeholder", async () => {
    axios.get.mockResolvedValueOnce({ data: { borrowed_books: [] } });
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: /dashboard/i })).toBeInTheDocument();
    // DataGrid renders a grid root element; assert the container is present
    expect(document.querySelector(".MuiDataGrid-root")).toBeTruthy();
  });

  it("renders borrowed_books table from API and shows overdue flags", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        borrowed_books: [
          {
            id: 4,
            title: "Moby Dick",
            author: "Herman Melville",
            borrowed_at: "2025-08-19T23:49:30.925Z",
            due_date: "2025-09-02T23:49:30.925Z",
            returned_at: "2025-10-03T04:03:44.752Z",
            overdue: false,
          },
          {
            id: 5,
            title: "Old Book",
            author: "Some Author",
            borrowed_at: "2025-07-01T08:00:00.000Z",
            due_date: "2025-07-15T08:00:00.000Z",
            returned_at: null,
            overdue: true,
          },
        ],
      },
    });

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    // wait for rows to render
    expect(await screen.findByText(/Moby Dick/i)).toBeInTheDocument();
    expect(await screen.findByText(/Old Book/i)).toBeInTheDocument();

    // Overdue column shows "Yes" for overdue and "No" otherwise
    expect(await screen.findByText("No")).toBeInTheDocument();
    expect(await screen.findByText("Yes")).toBeInTheDocument();

    // authors present
    expect(screen.getByText(/Herman Melville/i)).toBeInTheDocument();
    expect(screen.getByText(/Some Author/i)).toBeInTheDocument();
  });
});
