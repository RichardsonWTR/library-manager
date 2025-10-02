import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

test("navigates to Register page", async () => {
  render(
    <MemoryRouter initialEntries={["/"]}>
      <App />
    </MemoryRouter>,
  );

  await userEvent.click(screen.getByText(/register/i));
  expect(await screen.findByRole("heading", { name: /Create an Account/i })).toBeInTheDocument();
});
