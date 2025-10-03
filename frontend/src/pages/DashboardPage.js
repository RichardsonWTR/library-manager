import React from "react";
import { Container, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

export default function DashboardPage() {
  const columns = [];
  const rows = [];

  return (
    <Container maxWidth="lg">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Dashboard
      </Typography>
      <div style={{ height: 500, width: "100%" }}>
        <DataGrid rows={rows} columns={columns} pageSize={10} rowsPerPageOptions={[5, 10, 25]} loading={false} autoHeight />
      </div>
    </Container>
  );
}
