import "./App.css";
import Login from "./Pages/Login";
import { BrowserRouter as Router,Routes, Route } from "react-router-dom";
import Sign from "./Pages/Sign";
import Forget from "./Pages/Forget";
import Dashboard from "./Pages/Dahboard";
import Home from "./Pages/HomeDashboard";
import AdminDashboard from "./Pages/Admindashbo";
import CoordinatorDashboard from "./Pages/Coordinatordashbo";

function App() {
  return (
      <Routes>
        <Route path="/" element={<Login/>} />
        <Route path="/home" element={<Home />} />
        <Route path="/sign" element={<Sign />} />
        <Route path="/forgot" element={<Forget />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/Admindashboard" element={<AdminDashboard />} />
        <Route path="/Coordinatordashboard" element={<CoordinatorDashboard />} />
        
      </Routes>
  );
}

export default App;
