import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import "./report.css";

// Base URL for your API
const API_BASE_URL = "http://localhost:8090/api/admission";

export default function Report() {
  const [data, setData] = useState([]);
  const navigate = useNavigate();

  // GET: Fetch data from the API
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getall`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

 // Export to Excel
const exportToExcel = () => {
  // Pick only safe fields (exclude casteCertificate, marksheet, photo, signature)
  const exportData = data.map((item, index) => ({
    ID: item.id,
    "First Name": item.firstName,
    "Last Name": item.lastName,
    Mobile: item.mobile,
    Email: item.email,
    "Full Name": item.fullName,
    "Mother Name": item.motherName,
    Gender: item.gender,
    Address: item.address,
    State: item.state,
    "Pin Code": item.pinCode,
    Aadhaar: item.aadhaar,
    DOB: item.dob,
    Age: item.age,
    Religion: item.religion,
    "Caste Category": item.casteCategory,
    Caste: item.caste,
    PH: item.physicallyHandicapped,
    // Files → show simple info instead of raw byte[]
    "Caste Certificate": item.casteCertificate ? "Uploaded" : "Not Uploaded",
    Marksheet: item.marksheet ? "Uploaded" : "Not Uploaded",
    Photo: item.photo ? "Uploaded" : "Not Uploaded",
    Signature: item.signature ? "Uploaded" : "Not Uploaded",
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Admissions");
  XLSX.writeFile(workbook, "Admissions_Report.xlsx");
};


  // DELETE: Delete an entry from the API
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      fetchData();
      alert("Form deleted successfully!");
    } catch (error) {
      console.error("Error deleting form:", error);
      alert("Error deleting form.");
    }
  };

  // UPDATE: Navigate to the unified admission form with the item's ID
  const handleEdit = (id) => {
    navigate(`/Admission_Form/${id}`);
  };

  return (
    <div className="report-container">
      <h2 className="report-title">Admission Report</h2>
      <button className="btn-export" onClick={exportToExcel}>
        Export to Excel
      </button>

      <table className="report-table">
        <thead>
          <tr>
            <th>#</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Mobile</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.firstName}</td>
                <td>{item.lastName}</td>
                <td>{item.mobile}</td>
                <td>{item.email}</td>
                <td>
                  {/* Pass the item.id to the handleEdit function */}
                  <button className="btn-edit" onClick={() => handleEdit(item.id)}>
                    Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="no-data">
                No records found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}