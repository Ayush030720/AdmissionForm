import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import RegistrationForm from "./RegistrationForm/Registration";
import LoginForm from "./Login/Login";
import AdmissionForm from "./Admission_Form/AdmissionForm";
import Report from "./Report/report";
import EditForm from "./Report/EditForm";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RegistrationForm />}></Route>
          <Route path="/Login" element={<LoginForm />}></Route>
          <Route path="/Admission_Form" element={<AdmissionForm />}></Route>
          <Route path="/Admission_Form/:id" element={<AdmissionForm />} />
          <Route path="/Report" element={<Report />}></Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
