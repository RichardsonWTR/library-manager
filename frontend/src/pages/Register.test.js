import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Register from "./Register";
import axios from "axios";

// mock axios
jest.mock("axios");

describe("Register Component", () => {
    it("renders the form fields", () => {
        render(<Register />);
        expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /register/i })).toBeInTheDocument();
    });

    it("shows validation errors when fields are empty", async () => {
        render(<Register />);
        fireEvent.click(screen.getByRole("button", { name: /register/i }));

        const errors = await screen.findAllByText(/required/i);
        expect(errors).toHaveLength(3);
    });

    it("submits valid form and shows success message", async () => {
        window.alert = jest.fn();
        axios.post.mockResolvedValueOnce({ data: { id: 1, name: "Alice" } });

        render(<Register />);
        fireEvent.change(screen.getByLabelText(/name/i), { target: { value: "Alice" } });
        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alice@example.com" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });

        fireEvent.click(screen.getByRole("button", { name: /register/i }));

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                "http://localhost:5000/users",
                {
                    user: {
                        name: "Alice",
                        email: "alice@example.com",
                        password: "password123"
                    }
                }
            );
        });
    });

    it("shows error message on failed registration", async () => {
        window.alert = jest.fn();
        axios.post.mockRejectedValueOnce(new Error("Request failed"));

        render(<Register />);
        fireEvent.change(screen.getByLabelText(/name/i), { target: { value: "Alice" } });
        fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "alice@example.com" } });
        fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "password123" } });

        fireEvent.click(screen.getByRole("button", { name: /register/i }));

        await waitFor(() => {
            expect(window.alert).toHaveBeenCalledWith("Registration failed!");
        });
    });
});
