// RegistrationForm.jsx
import React, { useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import "./registration.css";
import axios from "axios";
export default function RegistrationForm() {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      fullName: "",
      mobile: "",
      photo: null,
      email: "",
      password: "",
      confirmPassword: "",
    },

    validationSchema: Yup.object({
      firstName: Yup.string().required("First Name is required"),
      lastName: Yup.string().required("Last Name is required"),
      mobile: Yup.string()
        .matches(/^[0-9]{10}$/, "Mobile number must be 10 digits")
        .required("Mobile Number is required"),
      photo: Yup.mixed()
        .required("Photo is required")
        .test("fileSize", "File size must be under 1MB", (value) =>
          value ? value.size <= 1024 * 1024 : false
        )
        .test(
          "fileFormat",
          "Unsupported format (Only JPG, JPEG, PNG)",
          (value) =>
            value
              ? ["image/jpeg", "image/jpg", "image/png"].includes(value.type)
              : false
        ),
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), null], "Passwords must match")
        .required("Confirm Password is required"),
    }),

    onSubmit: async (values) => {
      try {
        const formData = new FormData();
        formData.append("firstName", values.firstName);
        formData.append("middleName", values.middleName);
        formData.append("lastName", values.lastName);
        formData.append("fullName", values.fullName);
        formData.append("mobile", values.mobile);
        formData.append("photo", values.photo); // file
        formData.append("email", values.email);
        formData.append("password", values.password);
         formData.append("confirmPassword", values.confirmPassword); 
        if (formData.photo) formData.append("photo", values.photo);
        const response = await axios.post(
          "http://localhost:8090/api/registration",
          formData,
        );
        alert("Registration Successful ✅");
        console.log("Registered Data:", values);
        console.log("Signup successful:", response.data);
        navigate("/login"); // redirect to login page
      } catch (err) {
        console.error("Signup error:");
        alert("Signup failed. Please try again.");
      }
    },
  });

  // Auto-generate Full Name
  useEffect(() => {
    formik.setFieldValue(
      "fullName",
      `${formik.values.firstName} ${formik.values.middleName} ${formik.values.lastName}`.trim()
    );
  }, [
    formik.values.firstName,
    formik.values.middleName,
    formik.values.lastName,
  ]);

  return (
    <div className="container mt-4" style={{ maxWidth: "500px" }}>
      <div className="registration-card">
        <h3>Registration Form</h3>
        <form onSubmit={formik.handleSubmit}>
          {/* First Name */}
          <div className="mb-3">
            <label className="form-label">First Name *</label>
            <input
              type="text"
              name="firstName"
              className={`form-control ${
                formik.errors.firstName && formik.touched.firstName
                  ? "is-invalid"
                  : ""
              }`}
              placeholder="Enter First Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.firstName}
            />
            <div className="invalid-feedback">{formik.errors.firstName}</div>
          </div>

          {/* Middle Name */}
          <div className="mb-3">
            <label className="form-label">Middle Name</label>
            <input
              type="text"
              name="middleName"
              className="form-control"
              placeholder="Enter Middle Name"
              onChange={formik.handleChange}
              value={formik.values.middleName}
            />
          </div>

          {/* Last Name */}
          <div className="mb-3">
            <label className="form-label">Last Name *</label>
            <input
              type="text"
              name="lastName"
              className={`form-control ${
                formik.errors.lastName && formik.touched.lastName
                  ? "is-invalid"
                  : ""
              }`}
              placeholder="Enter Last Name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.lastName}
            />
            <div className="invalid-feedback">{formik.errors.lastName}</div>
          </div>

          {/* Full Name (readonly) */}
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="fullName"
              className="form-control"
              value={formik.values.fullName}
              readOnly
            />
          </div>

          {/* Mobile */}
          <div className="mb-3">
            <label className="form-label">Mobile Number *</label>
            <input
              type="text"
              name="mobile"
              className={`form-control ${
                formik.errors.mobile && formik.touched.mobile
                  ? "is-invalid"
                  : ""
              }`}
              placeholder="Enter 10-digit Mobile"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.mobile}
            />
            <div className="invalid-feedback">{formik.errors.mobile}</div>
          </div>

          {/* Photo */}
          <div className="mb-3">
            <label className="form-label">Upload Photo *</label>
            <input
              type="file"
              name="photo"
              className={`form-control ${
                formik.errors.photo && formik.touched.photo ? "is-invalid" : ""
              }`}
              accept=".jpg,.jpeg,.png"
              onChange={(event) => {
                formik.setFieldValue("photo", event.currentTarget.files[0]);
              }}
              onBlur={formik.handleBlur}
            />
            <div className="invalid-feedback">{formik.errors.photo}</div>
          </div>

          {/* Email */}
          <div className="mb-3">
            <label className="form-label">Email (Username) *</label>
            <input
              type="email"
              name="email"
              className={`form-control ${
                formik.errors.email && formik.touched.email ? "is-invalid" : ""
              }`}
              placeholder="Enter Email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            <div className="invalid-feedback">{formik.errors.email}</div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="form-label">Password *</label>
            <input
              type="password"
              name="password"
              className={`form-control ${
                formik.errors.password && formik.touched.password
                  ? "is-invalid"
                  : ""
              }`}
              placeholder="Enter Password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
            />
            <div className="invalid-feedback">{formik.errors.password}</div>
          </div>

          {/* Confirm Password */}
          <div className="mb-3">
            <label className="form-label">Confirm Password *</label>
            <input
              type="password"
              name="confirmPassword"
              className={`form-control ${
                formik.errors.confirmPassword && formik.touched.confirmPassword
                  ? "is-invalid"
                  : ""
              }`}
              placeholder="Re-enter Password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.confirmPassword}
            />
            <div className="invalid-feedback">
              {formik.errors.confirmPassword}
            </div>
          </div>

          <div className="d-grid">
            <button type="submit" className="btn btn-primary">
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
