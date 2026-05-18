import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import EditorPage from "./pages/EditorPage";
import ProtectedRoute from "./components/ProtectedRoute";

const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* LOGIN */}
        <Route
          path="/"
          element={
            isAuthenticated() ? <Navigate to="/editor" /> : <Login />
          }
        />

        {/* REGISTER */}
        <Route
          path="/register"
          element={
            isAuthenticated() ? <Navigate to="/editor" /> : <Register />
          }
        />

        {/* EDITOR (PROTECTED) */}
        <Route
          path="/editor"
          element={
            <ProtectedRoute>
              <EditorPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
