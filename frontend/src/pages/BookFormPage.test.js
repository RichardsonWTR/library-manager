import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BookFormPage from "./BookFormPage";
import axios from "axios";
import { MemoryRouter, Route, Routes } from "react-router-dom";

jest.mock("axios");

const renderWithRouter = (ui, { route = "/" } = {}) => {
  window.history.pushState({}, "Test page", route);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/books/:id?" element={ui} />
      </Routes>
    </MemoryRouter>,
  );
};

describe("BookFormPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
  });

  it("renders create form and submits new book", async () => {
    axios.post.mockResolvedValue({ data: { id: 1 } });

    renderWithRouter(<BookFormPage />, { route: "/books" });

    fireEvent.change(screen.getByLabelText(/Title/i), { target: { value: "Test Book" } });
    fireEvent.change(screen.getByLabelText(/Author/i), { target: { value: "Test Author" } });
    fireEvent.change(screen.getByLabelText(/Genre/i), { target: { value: "Fiction" } });
    fireEvent.change(screen.getByLabelText(/ISBN/i), { target: { value: "1234567890" } });
    fireEvent.change(screen.getByLabelText(/Total Copies/i), { target: { value: "5" } });

    fireEvent.click(screen.getByText(/Create Book/i));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:5000/books",
        {
          title: "Test Book",
          author: "Test Author",
          genre: "Fiction",
          isbn: "1234567890",
          total_copies: 5,
        },
        { headers: { Authorization: "Bearer " } },
      );
    });
  });

  it("renders edit form and submits updated book", async () => {
    const bookData = {
      id: 10,
      title: "Old Title",
      author: "Old Author",
      genre: "Non-fiction",
      isbn: "1111111111",
      total_copies: 2,
    };

    axios.get.mockResolvedValue({ data: bookData });
    axios.patch.mockResolvedValue({ data: { ...bookData, title: "Updated Title" } });

    renderWithRouter(<BookFormPage />, { route: "/books/10" });

    // Wait for book to load
    await waitFor(() => expect(screen.getByDisplayValue("Old Title")).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Title/i), { target: { value: "Updated Title" } });
    fireEvent.click(screen.getByText(/Update Book/i));

    await waitFor(() => {
      expect(axios.patch).toHaveBeenCalledWith(
        "http://localhost:5000/books/10",
        {
          title: "Updated Title",
          author: "Old Author",
          genre: "Non-fiction",
          isbn: "1111111111",
          total_copies: 2,
          id: 10,
        },
        { headers: { Authorization: "Bearer " } },
      );
    });
  });

  it("shows validation errors if fields are empty", async () => {
    renderWithRouter(<BookFormPage />, { route: "/books" });

    fireEvent.click(screen.getByText(/Create Book/i));

    expect(await screen.findAllByText(/required/i)).toHaveLength(5);
  });
});
