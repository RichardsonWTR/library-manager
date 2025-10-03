import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Borrowings from "./Borrowings";
import axios from "axios";

jest.mock("axios");

describe("Borrowings page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
    localStorage.setItem("jwt", "fake-jwt-token");
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "librarian" }));
  });

  const mockBorrowings = [
    {
      id: 1,
      user_id: 2,
      book_id: 3,
      borrowed_at: "2025-10-01T00:00:00Z",
      returned_at: null,
      created_at: "2025-10-01T00:00:00Z",
      updated_at: "2025-10-01T00:00:00Z",
      due_after: "2025-10-10T00:00:00Z",
    },
    {
      id: 2,
      user_id: 3,
      book_id: 4,
      borrowed_at: "2025-10-02T00:00:00Z",
      returned_at: "2025-10-03T00:00:00Z",
      created_at: "2025-10-02T00:00:00Z",
      updated_at: "2025-10-03T00:00:00Z",
      due_after: null,
    },
  ];

  it("renders borrowings table", async () => {
    axios.get.mockResolvedValueOnce({ data: mockBorrowings });

    render(<Borrowings />);

    expect(await screen.findByText("Borrowings")).toBeInTheDocument();
    expect(await screen.findByText("1")).toBeInTheDocument();
    expect(await screen.findByText("4")).toBeInTheDocument();
  });

  it("shows 'Mark as returned' button for librarian if returned_at is empty", async () => {
    axios.get.mockResolvedValueOnce({ data: mockBorrowings });

    render(<Borrowings />);

    const button = await screen.findByText("Mark as returned");
    expect(button).toBeInTheDocument();
  });

  it("sends PATCH request when 'Mark as returned' is clicked", async () => {
    axios.get.mockResolvedValue({ data: mockBorrowings });
    axios.patch.mockResolvedValue({ data: {} });

    render(<Borrowings />);

    const button = await screen.findByText("Mark as returned");
    fireEvent.click(button);

    await waitFor(() => {
      expect(axios.patch).toHaveBeenCalledWith(
        "http://localhost:5000/borrowings/1",
        expect.objectContaining({ returned_at: expect.any(String) }),
        expect.any(Object), // headers
      );
      expect(window.alert).toHaveBeenCalledWith("Borrowing marked as returned");
    });
  });
});
