import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import axios from "axios";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

jest.mock(
  "./pages/Books",
  () =>
    function BooksMock() {
      return <h1>Books</h1>;
    },
);
jest.mock(
  "./pages/DashboardPage",
  () =>
    function DashboardPageMock() {
      return <h1>Dashboard</h1>;
    },
);

jest.mock("axios");

beforeEach(() => {
  localStorage.clear();
  jest.restoreAllMocks();
});

test("shows login link when user is not logged in", () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );

  expect(screen.getByText(/login/i)).toBeInTheDocument();
});

test("hides the login link when user is logged in", () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com" }));

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  expect(screen.queryByText(/login/i)).not.toBeInTheDocument();
});

test("shows register link when user is not logged in", () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );

  expect(screen.getByText(/register/i)).toBeInTheDocument();
});

test("shows the logout link when user is logged in", () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com" }));

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  expect(screen.queryByText(/logout/i)).toBeInTheDocument();
});

test("hides the logout link when user is not logged in", () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );

  expect(screen.queryByText(/logout/i)).not.toBeInTheDocument();
});

test("hides the register link when user is logged in", () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com" }));

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  expect(screen.queryByText(/register/i)).not.toBeInTheDocument();
});

test("shows a welcome message when user is logged in", () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com" }));

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { level: 3, name: /welcome, alice!/i })).toBeInTheDocument();
});

describe("App logout flow", () => {
  it("shows Logout if user is logged in", () => {
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "librarian" }));
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Logout/i)).toBeInTheDocument();
  });

  it("calls API, clears storage, and redirects on logout", async () => {
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "librarian" }));
    axios.delete.mockResolvedValueOnce({ status: 204 });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText(/Logout/i));

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith("/logout");
      expect(localStorage.getItem("user")).toBeNull();
    });
  });
});
test("navigates to Register page", async () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/register/i));
  expect(await screen.findByRole("heading", { name: /Create an Account/i })).toBeInTheDocument();
});

test("navigates to Login page", async () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/login/i));
  expect(await screen.findByRole("heading", { name: /Login/i })).toBeInTheDocument();
});

test("navigates to books page", async () => {
  localStorage.setItem("user", JSON.stringify({ id: 1, name: "Alice", email: "alice@example.com", role: "librarian" }));

  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/books/i));
  expect(await screen.findByRole("heading", { name: /books/i })).toBeInTheDocument();
});

xtest("navigates to Dashboard page", async () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/Dashboard/i));
  expect(await screen.findByRole("heading", { name: /Dashboard/i })).toBeInTheDocument();
});
