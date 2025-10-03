import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import axios from "axios";
import Books from "./Books";

jest.mock("axios");

afterEach(() => {
  // Restore real timers after each test to prevent leakage
  jest.useRealTimers();
});

describe("Books Page", () => {
  const mockBooks = [
    {
      id: 1,
      title: "Inferno",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780804172264",
      total_copies: 7,
      created_at: "2025-10-01T10:00:00Z",
      updated_at: "2025-10-01T12:00:00Z",
    },
    {
      id: 2,
      title: "Angels & Demons",
      author: "Dan Brown",
      genre: "Thriller",
      isbn: "9780743493468",
      total_copies: 10,
      created_at: "2025-10-01T11:00:00Z",
      updated_at: "2025-10-01T13:00:00Z",
    },
  ];

  beforeEach(() => {
    axios.get.mockResolvedValue({ data: mockBooks });
  });

  it("renders the heading", async () => {
    render(<Books />);
    expect(await screen.findByText(/Books/i)).toBeInTheDocument();
  });

  it("renders DataGrid with all columns and rows", async () => {
    render(<Books />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith("http://localhost:5000/books", { headers: { "Content-Type": "application/json" } });
    });

    expect(await screen.findByText(/Books/i)).toBeInTheDocument();

    for (const book of mockBooks) {
      await expect(screen.findByText(book.title)).resolves.toBeInTheDocument();
      await expect(screen.findAllByText(book.author)).resolves.not.toHaveLength(0);
      await expect(screen.findAllByText(book.genre)).resolves.not.toHaveLength(0);
      await expect(screen.findByText(book.isbn)).resolves.toBeInTheDocument();
      await expect(screen.findAllByText(book.total_copies.toString())).resolves.not.toHaveLength(0);
    }
  });

  it("calls /borrowings and shows success alert", async () => {
    axios.get.mockResolvedValue({ data: mockBooks });
    localStorage.setItem("user", JSON.stringify({ id: 42, name: "Bob Smith", email: "bob@example.com" }));
    localStorage.setItem("token", "some token");
    const date = new Date("2023-05-14");
    jest.useFakeTimers().setSystemTime(date);
    window.alert = jest.fn();

    render(<Books />);

    // wait for data grid to load
    await waitFor(() => screen.getByText("Angels & Demons"));

    fireEvent.click(screen.getAllByText(/Borrow/i)[1]);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:5000/borrowings",
        {
          book_id: 2,
          user_id: 42,
          borrowed_at: 1684022400050,
        },
        { headers: { Authorization: "Bearer some token" } },
      );
      expect(window.alert).toHaveBeenCalledWith("Book borrowed successfully!");
    });
  });
});
