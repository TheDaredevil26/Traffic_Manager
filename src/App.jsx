import { Routes, Route, useNavigate } from "react-router-dom";
import CitySyncLanding from "./CitySync_JSX/CitySyncLanding";
import CitySyncSimulation from "./CitySync_JSX/CitySyncSimulation";

export default function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route 
        path="/" 
        element={<CitySyncLanding onLaunchSimulation={() => navigate("/dashboard")} />} 
      />
      <Route 
        path="/dashboard" 
        element={<CitySyncSimulation onExitConsole={() => navigate("/")} />} 
      />
    </Routes>
  );
}

