// src/components/EditForm.js
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios"; // Import Axios

// Base URL for your API
const API_BASE_URL = "http://localhost:8090/api/admission";

export default function EditForm() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get the data passed from the Report component
  const { formData } = location.state;

  // Set the form state with the received data
  const [form, setForm] = useState(formData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // PUT: Submit the updated data to the API
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.put(`${API_BASE_URL}/${form.id}`, form);
      alert("Form updated successfully!");
      navigate("/report"); // Navigate back to the report page
    } catch (error) {
      console.error("Error updating form:", error);
      alert("Error updating form.");
    }
  };

  return (
    <div className="edit-form-container">
      <h2>Edit Admission Form</h2>
      <form onSubmit={handleSubmit}>
        <label>
          First Name:
          <input
            type="text"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
          />
        </label>
        {/* Add all other form fields here */}
        <label>
          Last Name:
          <input
            type="text"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
          />
        </label>
        <label>
          Mobile:
          <input
            type="text"
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
          />
        </label>
        <label>
          Email:
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
          />
        </label>
        {/*
          ... include all other form fields like address, etc.
          You'll need to add a similar input for each field you want to be editable.
        */}
        <button type="submit">Update</button>
      </form>
    </div>
  );
}