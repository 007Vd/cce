import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  registerUser,
} from "../services/authService";

function Register() {

  const navigate = useNavigate();

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleRegister() {

    setError("");

    if (!username || !password) {
      setError("All fields are required");
      return;
    }

    try {

      setLoading(true);

      await registerUser(
        username,
        password
      );

      navigate("/");

    } catch (err) {

      setError(
        err.response?.data?.msg ||
        "Registration failed"
      );

    } finally {

      setLoading(false);
    }
  }

  return (
    <div>

      <h2>Register</h2>

      <input
        placeholder="Username"
        value={username}
        onChange={(e) =>
          setUsername(e.target.value)
        }
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
      />

      <button
        onClick={handleRegister}
        disabled={loading}
      >
        {
          loading
            ? "Creating..."
            : "Register"
        }
      </button>

      {
        error && (
          <p>{error}</p>
        )
      }

    </div>
  );
}

export default Register;