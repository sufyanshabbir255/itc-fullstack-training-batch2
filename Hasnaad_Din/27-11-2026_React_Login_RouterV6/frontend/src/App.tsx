import { Routes, Route } from "react-router-dom";
import LoginPage from "./LoginPage.tsx";
import TaskManager from "./TaskManager.tsx";
import SignupPage from "./SignupPage.tsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/tasks" element={<TaskManager />} />
      <Route path="/signup" element={<SignupPage />} />
    </Routes>
  );
}

export default App;
