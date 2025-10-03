import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import Books from "./Books";

jest.mock("axios");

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

  xit("renders the heading", async () => {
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
});
