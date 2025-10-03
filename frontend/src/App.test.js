import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

beforeEach(() => {
  localStorage.clear();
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
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/books/i));
  expect(await screen.findByRole("heading", { name: /books/i })).toBeInTheDocument();
});
