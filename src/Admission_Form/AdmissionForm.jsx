// AdmissionForm.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Import useParams
import * as Yup from "yup";
import { useFormik } from "formik";
import axios from "axios";
import Select from "react-select";
import "./AdmissionForm.css";

// Utility: Generate unique Admission ID (This is now redundant for updates)
const generateAdmissionId = () => {
  return "ADM-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
};

// Validation schema
const validationSchema = Yup.object({
  title: Yup.string().required("Title is required"),
  firstName: Yup.string().required("First Name is required"),
  lastName: Yup.string().required("Last Name is required"),
  motherName: Yup.string().required("Mother Name is required"),
  gender: Yup.string().required("Gender is required"),
  address: Yup.string().required("Address is required"),
  taluka: Yup.string().required("Taluka is required"),
  district: Yup.string().required("District is required"),
  pinCode: Yup.string()
    .matches(/^[0-9]{6}$/, "Pin Code must be 6 digits")
    .required("Pin Code is required"),
  state: Yup.string().required("State is required"),
  mobile: Yup.string()
    .matches(/^[0-9]{10}$/, "Mobile must be 10 digits")
    .required("Mobile number is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  aadhaar: Yup.string()
    .matches(/^[0-9]{12}$/, "Aadhaar must be 12 digits")
    .required("Aadhaar is required"),
  dob: Yup.date().required("Date of Birth is required"),
  religion: Yup.string().required("Religion is required"),
  casteCategory: Yup.string().required("Caste Category is required"),
  caste: Yup.string().required("Caste is required"),
  photo: Yup.mixed().required("Photo is required"),
  signature: Yup.mixed().required("Signature is required"),
  casteCertificate: Yup.mixed().required("Caste Certificate is required"),
  marksheet: Yup.mixed().required("Marksheet is required"),
  physicallyHandicapped: Yup.string().required("Please select an option"),
});

export default function AdmissionForm() {
  const { id } = useParams(); // Get the ID from the URL for updates
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [admissionId] = useState(generateAdmissionId()); // Keep for new forms, ignore for updates
  const [formInitialized, setFormInitialized] = useState(false);

  const formik = useFormik({
    initialValues: {
      title: "",
      firstName: "",
      middleName: "",
      lastName: "",
      fullName: "",
      motherName: "",
      gender: "",
      address: "",
      taluka: "",
      district: "",
      pinCode: "",
      state: "",
      mobile: "",
      email: "",
      aadhaar: "",
      dob: "",
      age: "",
      religion: "",
      casteCategory: "",
      caste: "",
      physicallyHandicapped: "",
      casteCertificate: null,
      marksheet: null,
      photo: null,
      signature: null,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const formData = new FormData();
        // Append all text fields
        formData.append("title", values.title);
        formData.append("firstName", values.firstName);
        formData.append("middleName", values.middleName);
        formData.append("lastName", values.lastName);
        formData.append("fullName", values.fullName);
        formData.append("motherName", values.motherName);
        formData.append("gender", values.gender);
        formData.append("address", values.address);
        formData.append("taluka", values.taluka);
        formData.append("district", values.district);
        formData.append("pinCode", values.pinCode);
        formData.append("state", values.state);
        formData.append("mobile", values.mobile);
        formData.append("email", values.email);
        formData.append("aadhaar", values.aadhaar);
        formData.append("dob", values.dob);
        formData.append("age", values.age);
        formData.append("religion", values.religion);
        formData.append("casteCategory", values.casteCategory);
        formData.append("caste", values.caste);
        formData.append("physicallyHandicapped", values.physicallyHandicapped);
        Object.entries(values).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            formData.append(key, value);
          }
        });

        const config = {
          headers: { "Content-Type": "multipart/form-data" },
        };

        if (id) {
          // UPDATE (PUT) Request
          await axios.put(
            `http://localhost:8090/api/admission/${id}`,
            formData,
            config
          );
          alert("Admission form updated successfully ✅");
        } else {
          // CREATE (POST) Request
          await axios.post(
            "http://localhost:8090/api/admission",
            formData,
            config
          );
          alert("Admission form submitted successfully ✅");
        }

        navigate("/Report");

         // Prevent back navigation
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", () => {
      window.history.pushState(null, "", window.location.href);
    });
      } catch (err) {
        console.error("Error submitting form:", err);
        alert("Failed to submit admission form ❌");
      }
    },
  });

  // Fetch data for updates
  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`http://localhost:8090/api/admission/${id}`)
        .then((response) => {
          // Set formik values with fetched data
          const fetchedData = response.data;
          // Note: files (byte[]) from backend are not useful for Formik. We will handle this on the backend.
          formik.setValues({
            ...fetchedData,
            // Reset file fields on update form as they are handled separately
            casteCertificate: null,
            marksheet: null,
            photo: null,
            signature: null,
          });
          setLoading(false);
          setFormInitialized(true);
        })
        .catch((error) => {
          console.error("Error fetching data:", error);
          setLoading(false);
          // Redirect to report or handle error
          navigate("/Report");
        });
    } else {
      setFormInitialized(true); // Ready for a new form
    }
  }, [id, navigate]);

  // Auto-generate Full Name
  useEffect(() => {
    if (
      formik.values.firstName ||
      formik.values.middleName ||
      formik.values.lastName
    ) {
      formik.setFieldValue(
        "fullName",
        `${formik.values.firstName || ""} ${formik.values.middleName || ""} ${
          formik.values.lastName || ""
        }`.trim()
      );
    }
  }, [
    formik.values.firstName,
    formik.values.middleName,
    formik.values.lastName,
  ]);

  // Auto-calculate Age from DOB
  useEffect(() => {
    if (formik.values.dob) {
      const birthDate = new Date(formik.values.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      formik.setFieldValue("age", age.toString()); // Ensure age is a string for the form value
    }
  }, [formik.values.dob]);

  // Religion options
  const religionOptions = [
    { value: "hindu", label: "Hindu" },
    { value: "muslim", label: "Muslim" },
    { value: "christian", label: "Christian" },
    { value: "sikh", label: "Sikh" },
    { value: "other", label: "Other" },
  ];

  // File Validation
  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
        alert("Only JPEG, JPG, PNG formats are allowed");
        return;
      }
      if (file.size > 1024 * 1024) {
        alert("File must be less than 1MB");
        return;
      }
      formik.setFieldValue(field, file);
    }
  };

  if (loading || !formInitialized) {
    return <div>Loading form...</div>;
  }

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">
        {id ? "Update Admission Form" : "New Admission Form"}
      </h2>
      <div className="card-container"> {/* Updated class here */}
        <form onSubmit={formik.handleSubmit}>
          {/* Row 1: Title, First Name, Middle Name */}
          <div className="row g-3">
            <div className="col-md-2">
              <div className="mb-3">
                <label htmlFor="title" className="form-label">
                  Title *
                </label>
                <select
                  id="title"
                  className={`form-select ${
                    formik.touched.title && formik.errors.title
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("title")}
                >
                  <option value="">Select</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Mrs.">Mrs.</option>
                </select>
                {formik.touched.title && formik.errors.title ? (
                  <div className="invalid-feedback">{formik.errors.title}</div>
                ) : null}
              </div>
            </div>

            <div className="col-md-5">
              <div className="mb-3">
                <label htmlFor="firstName" className="form-label">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstName"
                  className={`form-control ${
                    formik.touched.firstName && formik.errors.firstName
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("firstName")}
                />
                {formik.touched.firstName && formik.errors.firstName ? (
                  <div className="invalid-feedback">
                    {formik.errors.firstName}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-5">
              <div className="mb-3">
                <label htmlFor="middleName" className="form-label">
                  Middle Name
                </label>
                <input
                  type="text"
                  id="middleName"
                  className="form-control"
                  {...formik.getFieldProps("middleName")}
                />
              </div>
            </div>
          </div>

          {/* Row 2: Last Name, Full Name */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="lastName" className="form-label">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="lastName"
                  className={`form-control ${
                    formik.touched.lastName && formik.errors.lastName
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("lastName")}
                />
                {formik.touched.lastName && formik.errors.lastName ? (
                  <div className="invalid-feedback">
                    {formik.errors.lastName}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="fullName" className="form-label">
                  Full Name
                </label>
                <input
                  type="text"
                  id="fullName"
                  className="form-control"
                  {...formik.getFieldProps("fullName")}
                  disabled
                />
              </div>
            </div>
          </div>

          {/* Row 3: Mother's Name, Gender */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="motherName" className="form-label">
                  Mother's Name *
                </label>
                <input
                  type="text"
                  id="motherName"
                  className={`form-control ${
                    formik.touched.motherName && formik.errors.motherName
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("motherName")}
                />
                {formik.touched.motherName && formik.errors.motherName ? (
                  <div className="invalid-feedback">
                    {formik.errors.motherName}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="gender" className="form-label">
                  Gender *
                </label>
                <select
                  id="gender"
                  className={`form-select ${
                    formik.touched.gender && formik.errors.gender
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("gender")}
                >
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {formik.touched.gender && formik.errors.gender ? (
                  <div className="invalid-feedback">{formik.errors.gender}</div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 4: Address, Taluka, District */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="address" className="form-label">
                  Address *
                </label>
                <textarea
                  id="address"
                  className={`form-control ${
                    formik.touched.address && formik.errors.address
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("address")}
                />
                {formik.touched.address && formik.errors.address ? (
                  <div className="invalid-feedback">
                    {formik.errors.address}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-3">
              <div className="mb-3">
                <label htmlFor="taluka" className="form-label">
                  Taluka *
                </label>
                <input
                  type="text"
                  id="taluka"
                  className={`form-control ${
                    formik.touched.taluka && formik.errors.taluka
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("taluka")}
                />
                {formik.touched.taluka && formik.errors.taluka ? (
                  <div className="invalid-feedback">{formik.errors.taluka}</div>
                ) : null}
              </div>
            </div>

            <div className="col-md-3">
              <div className="mb-3">
                <label htmlFor="district" className="form-label">
                  District *
                </label>
                <input
                  type="text"
                  id="district"
                  className={`form-control ${
                    formik.touched.district && formik.errors.district
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("district")}
                />
                {formik.touched.district && formik.errors.district ? (
                  <div className="invalid-feedback">
                    {formik.errors.district}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 5: Pin Code, State */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="pinCode" className="form-label">
                  Pin Code *
                </label>
                <input
                  type="text"
                  id="pinCode"
                  className={`form-control ${
                    formik.touched.pinCode && formik.errors.pinCode
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("pinCode")}
                />
                {formik.touched.pinCode && formik.errors.pinCode ? (
                  <div className="invalid-feedback">
                    {formik.errors.pinCode}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="state" className="form-label">
                  State *
                </label>
                <input
                  type="text"
                  id="state"
                  className={`form-control ${
                    formik.touched.state && formik.errors.state
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("state")}
                />
                {formik.touched.state && formik.errors.state ? (
                  <div className="invalid-feedback">{formik.errors.state}</div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 6: Mobile, Email */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="mobile" className="form-label">
                  Mobile *
                </label>
                <input
                  type="text"
                  id="mobile"
                  className={`form-control ${
                    formik.touched.mobile && formik.errors.mobile
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("mobile")}
                />
                {formik.touched.mobile && formik.errors.mobile ? (
                  <div className="invalid-feedback">{formik.errors.mobile}</div>
                ) : null}
              </div>
            </div>

            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  className={`form-control ${
                    formik.touched.email && formik.errors.email
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("email")}
                />
                {formik.touched.email && formik.errors.email ? (
                  <div className="invalid-feedback">{formik.errors.email}</div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 7: Aadhaar, DOB, Age */}
          <div className="row g-3">
            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="aadhaar" className="form-label">
                  Aadhaar *
                </label>
                <input
                  type="text"
                  id="aadhaar"
                  className={`form-control ${
                    formik.touched.aadhaar && formik.errors.aadhaar
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("aadhaar")}
                />
                {formik.touched.aadhaar && formik.errors.aadhaar ? (
                  <div className="invalid-feedback">
                    {formik.errors.aadhaar}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="dob" className="form-label">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  id="dob"
                  className={`form-control ${
                    formik.touched.dob && formik.errors.dob
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("dob")}
                />
                {formik.touched.dob && formik.errors.dob ? (
                  <div className="invalid-feedback">{formik.errors.dob}</div>
                ) : null}
              </div>
            </div>

            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="age" className="form-label">
                  Age
                </label>
                <input
                  type="text"
                  id="age"
                  className="form-control"
                  {...formik.getFieldProps("age")}
                  disabled
                />
              </div>
            </div>
          </div>

          {/* Row 8: Religion, Caste Category, Caste */}
          <div className="row g-3">
            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="religion" className="form-label">
                  Religion *
                </label>
                <Select
                  id="religion"
                  options={religionOptions}
                  onChange={(option) =>
                    formik.setFieldValue("religion", option.value)
                  }
                  value={religionOptions.find(
                    (option) => option.value === formik.values.religion
                  )}
                  className={`form-control-select ${
                    formik.touched.religion && formik.errors.religion
                      ? "is-invalid"
                      : ""
                  }`}
                  styles={{
                    control: (baseStyles, state) => ({
                      ...baseStyles,
                      borderColor:
                        formik.touched.religion && formik.errors.religion
                          ? "#dc3545"
                          : baseStyles.borderColor,
                    }),
                  }}
                />
                {formik.touched.religion && formik.errors.religion ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.religion}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="casteCategory" className="form-label">
                  Caste Category *
                </label>
                <input
                  type="text"
                  id="casteCategory"
                  className={`form-control ${
                    formik.touched.casteCategory && formik.errors.casteCategory
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("casteCategory")}
                />
                {formik.touched.casteCategory &&
                formik.errors.casteCategory ? (
                  <div className="invalid-feedback">
                    {formik.errors.casteCategory}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-md-4">
              <div className="mb-3">
                <label htmlFor="caste" className="form-label">
                  Caste *
                </label>
                <input
                  type="text"
                  id="caste"
                  className={`form-control ${
                    formik.touched.caste && formik.errors.caste
                      ? "is-invalid"
                      : ""
                  }`}
                  {...formik.getFieldProps("caste")}
                />
                {formik.touched.caste && formik.errors.caste ? (
                  <div className="invalid-feedback">{formik.errors.caste}</div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 9: Physically Handicapped */}
          <div className="row g-3">
            <div className="col-md-12">
              <div className="mb-3">
                <label className="form-label d-block">
                  Physically Handicapped *
                </label>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    id="handicappedYes"
                    value="Yes"
                    checked={formik.values.physicallyHandicapped === "Yes"}
                    onChange={() =>
                      formik.setFieldValue("physicallyHandicapped", "Yes")
                    }
                  />
                  <label
                    className="form-check-label"
                    htmlFor="handicappedYes"
                  >
                    Yes
                  </label>
                </div>
                <div className="form-check form-check-inline">
                  <input
                    className="form-check-input"
                    type="radio"
                    id="handicappedNo"
                    value="No"
                    checked={formik.values.physicallyHandicapped === "No"}
                    onChange={() =>
                      formik.setFieldValue("physicallyHandicapped", "No")
                    }
                  />
                  <label className="form-check-label" htmlFor="handicappedNo">
                    No
                  </label>
                </div>
                {formik.touched.physicallyHandicapped &&
                formik.errors.physicallyHandicapped ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.physicallyHandicapped}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Row 10: File Uploads */}
          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="casteCertificate" className="form-label">
                  Caste Certificate *
                </label>
                <input
                  type="file"
                  id="casteCertificate"
                  className={`form-control ${
                    formik.touched.casteCertificate &&
                    formik.errors.casteCertificate
                      ? "is-invalid"
                      : ""
                  }`}
                  onChange={(e) => handleFileChange(e, "casteCertificate")}
                />
                {formik.touched.casteCertificate &&
                formik.errors.casteCertificate ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.casteCertificate}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="marksheet" className="form-label">
                  Marksheet *
                </label>
                <input
                  type="file"
                  id="marksheet"
                  className={`form-control ${
                    formik.touched.marksheet && formik.errors.marksheet
                      ? "is-invalid"
                      : ""
                  }`}
                  onChange={(e) => handleFileChange(e, "marksheet")}
                />
                {formik.touched.marksheet && formik.errors.marksheet ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.marksheet}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="photo" className="form-label">
                  Photo *
                </label>
                <input
                  type="file"
                  id="photo"
                  className={`form-control ${
                    formik.touched.photo && formik.errors.photo
                      ? "is-invalid"
                      : ""
                  }`}
                  onChange={(e) => handleFileChange(e, "photo")}
                />
                {formik.touched.photo && formik.errors.photo ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.photo}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="col-md-6">
              <div className="mb-3">
                <label htmlFor="signature" className="form-label">
                  Signature *
                </label>
                <input
                  type="file"
                  id="signature"
                  className={`form-control ${
                    formik.touched.signature && formik.errors.signature
                      ? "is-invalid"
                      : ""
                  }`}
                  onChange={(e) => handleFileChange(e, "signature")}
                />
                {formik.touched.signature && formik.errors.signature ? (
                  <div className="invalid-feedback d-block">
                    {formik.errors.signature}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 mt-3">
            {id ? "Update" : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}