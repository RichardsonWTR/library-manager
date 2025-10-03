import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "./Login";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";

jest.mock("axios");

describe("Login Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test("renders email and password fields", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  test("shows validation errors when fields are empty", async () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    const errors = await screen.findAllByText(/required/i);
    expect(errors).toHaveLength(2);
  });

  test("calls axios.post on valid form submission", async () => {
    axios.post.mockResolvedValue({ data: { token: "dummy-jwt" } });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith("http://localhost:5000/login", {
        email: "user@example.com",
        password: "password123",
      });
    });
  });

  test("shows alert on failed login", async () => {
    axios.post.mockRejectedValue(new Error("Failed"));
    window.alert = jest.fn();

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "user@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Login failed!");
    });
  });

  test("saves JWT to localStorage after successful login", async () => {
    axios.post.mockResolvedValue({
      data: { token: "fake-jwt-token" },
    });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alice@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("fake-jwt-token");
    });
  });

  test("saves user info after successful login", async () => {
    const mockedUser = { id: 1, name: "Alice", email: "alice@example.com" };
    const mockedToken = "fake-jwt-token";

    axios.post.mockResolvedValue({ data: { token: mockedToken, user: mockedUser } });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alice@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem("user"))).toEqual(mockedUser);
    });
  });

  test.skip("redirects to / after successful login", async () => {
    const mockedUser = { id: 1, name: "Alice", email: "alice@example.com" };
    const mockedToken = "fake-jwt-token";

    axios.post.mockResolvedValue({ data: { token: mockedToken, user: mockedUser } });

    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alice@example.com" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // FIXME: adjust mocks for this expect work!
    // await waitFor(() => {
    //   expect(mockNavigate).toHaveBeenCalledWith("/");
    // });
  });
});
