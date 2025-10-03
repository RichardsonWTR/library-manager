import React, { useEffect, useState } from "react";
import { Typography, Box, TextField, Button } from "@mui/material";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const initialValues = {
  title: "",
  author: "",
  genre: "",
  isbn: "",
  total_copies: "",
};

const validationSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  author: Yup.string().required("Author is required"),
  genre: Yup.string().required("Genre is required"),
  isbn: Yup.string().required("ISBN is required"),
  total_copies: Yup.number().required("Total copies is required").min(1, "Must be at least 1"),
});

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [token, setToken] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
    }
  }, []);

  useEffect(() => {
    if (id) {
      axios
        .get(`http://localhost:5000/books/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => setBook(res.data))
        .catch((err) => console.error(err));
    }
  }, [id, token]);

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      if (id) {
        // Edit
        await axios.patch(`http://localhost:5000/books/${id}`, values, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        alert("Book updated successfully!");
      } else {
        // Create
        await axios.post(
          "http://localhost:5000/books",

          values,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        alert("Book created successfully!");
        resetForm();
      }
      navigate("/books");
    } catch (err) {
      console.error(err);
      alert("Failed to save book");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        {id ? "Edit Book" : "Create New Book"}
      </Typography>

      <Formik
        enableReinitialize
        initialValues={book || initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ values, handleChange, handleBlur, touched, errors, isSubmitting }) => (
          <Form>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <TextField
                fullWidth
                label="Title"
                name="title"
                value={values.title}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.title && Boolean(errors.title)}
                helperText={touched.title && errors.title}
              />
              <TextField
                fullWidth
                label="Author"
                name="author"
                value={values.author}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.author && Boolean(errors.author)}
                helperText={touched.author && errors.author}
              />
              <TextField
                fullWidth
                label="Genre"
                name="genre"
                value={values.genre}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.genre && Boolean(errors.genre)}
                helperText={touched.genre && errors.genre}
              />
              <TextField
                fullWidth
                label="ISBN"
                name="isbn"
                value={values.isbn}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.isbn && Boolean(errors.isbn)}
                helperText={touched.isbn && errors.isbn}
              />
              <TextField
                fullWidth
                label="Total Copies"
                name="total_copies"
                type="number"
                value={values.total_copies}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.total_copies && Boolean(errors.total_copies)}
                helperText={touched.total_copies && errors.total_copies}
              />
              <Button variant="contained" type="submit" disabled={isSubmitting}>
                {id ? "Update Book" : "Create Book"}
              </Button>
            </Box>
          </Form>
        )}
      </Formik>
    </div>
  );
}
