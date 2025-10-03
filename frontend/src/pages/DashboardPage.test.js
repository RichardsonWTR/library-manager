import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import DashboardPage from "./DashboardPage";

describe("DashboardPage (step1)", () => {
  it("renders the dashboard heading and DataGrid placeholder", () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: /dashboard/i })).toBeInTheDocument();
    // DataGrid renders a grid root element; assert the container is present
    expect(document.querySelector(".MuiDataGrid-root")).toBeTruthy();
  });
});
