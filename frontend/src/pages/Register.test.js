import { render, screen, fireEvent } from "@testing-library/react";
import Register from "./Register";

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
});
