import React from "react";
import { Container, TextField, Button, Typography, Box } from "@mui/material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import axios from "axios";

const Register = () => {
  return (
    <Container maxWidth="xs">
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Create an Account
      </Typography>
      <Formik
        initialValues={{ name: "", email: "", password: "", role: "member" }}
        validationSchema={Yup.object({
          name: Yup.string().required("Required"),
          email: Yup.string().email("Invalid email").required("Required"),
          role: Yup.string().oneOf(["member", "librarian"], "Invalid role").required("Role is required"),
          password: Yup.string().min(6, "Must be at least 6 characters").required("Required"),
        })}
        onSubmit={async (values, { setSubmitting }) => {
          try {
            await axios.post("http://localhost:5000/users", { user: values });
            alert("User registered successfully!");
          } catch (err) {
            alert("Registration failed!");
          }
          setSubmitting(false);
        }}
      >
        {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
          <Form>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                label="Name"
                name="name"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.name && Boolean(errors.name)}
                helperText={touched.name && errors.name}
                fullWidth
              />
              <TextField
                label="Email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.email && Boolean(errors.email)}
                helperText={touched.email && errors.email}
                fullWidth
              />
              <TextField
                label="Password"
                name="password"
                type="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.password && Boolean(errors.password)}
                helperText={touched.password && errors.password}
                fullWidth
              />
              <TextField
                select
                fullWidth
                name="role"
                label="Role"
                value={values.role}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.role && Boolean(errors.role)}
                helperText={touched.role && errors.role}
                slotProps={{
                  select: {
                    native: true,
                  },
                }}
              >
                <option value="">Select role</option>
                <option value="member">Member</option>
                <option value="librarian">Librarian</option>
              </TextField>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                Register
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </Container>
  );
};

export default Register;
