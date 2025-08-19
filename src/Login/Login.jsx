import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./LoginForm.css";
import axios from "axios";

const LoginForm = () => {
  const navigate = useNavigate();

  // Captcha state
  const [captcha, setCaptcha] = useState("");
  const [inputCaptcha, setInputCaptcha] = useState("");
   const [error, setError] = useState("");   // 👈 error state

  // Form fields
  const [formData, setFormData] = useState({
   email: "",
    password: "",
  });

  // Generate captcha on mount or refresh
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const randomCaptcha = Math.random().toString(36).substring(2, 8); // 6 chars
    setCaptcha(randomCaptcha);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();


    const {email, password } = formData;

    try{
        const response=await axios.post("http://localhost:8090/api/registration/validate",formData);
        alert(response.data)
         localStorage.setItem("IsLoggedin","tue");

         const hasfilledinfo=localStorage.getItem("hasfilledinfo")

         if(hasfilledinfo==='true'){
               navigate("/Admission_Form");
         }
    }catch(err){
      if(err.response){
        setError(err.response.data);
        alert("❌ Invalidemail or Password");
      }
      else{
        localStorage.setItem("hasfilledinfo","true");
      }
    }
   
  };

  return (
    <div className="login-card">
      <h3 className="text-center mb-4">Login</h3>
      <form onSubmit={handleSubmit}>
        {/*email */}
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input
            type="text"
            name="email"
            className="form-control"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        {/* Password */}
        <div className="form-group">
          <label className="form-label">Password *</label>
          <input
            type="password"
            name="password"
            className="form-control"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        {/* Captcha */}
        <div className="form-group">
          <label className="form-label">Captcha *</label>
          <div className="d-flex align-items-center gap-2 w-100">
            <input
              type="text"
              name="captcha"
              className="form-control"
              placeholder="Enter Captcha"
              value={inputCaptcha}
              onChange={(e) => setInputCaptcha(e.target.value)}
              required
            />
            <span className="captcha-box">{captcha}</span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={generateCaptcha}>
              ↻
            </button>
          </div>
        </div>

        {/* Login Button */}
        <button type="submit" className="btn btn-primary w-100 mt-3">
          Login
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
