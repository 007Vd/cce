import {
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  loginUser,
} from "../services/authService";

function Login() {

  const navigate = useNavigate();

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleLogin(e) {

    e.preventDefault();

    setError("");

    if (!username || !password) {
      setError("All fields are required");
      return;
    }

    try {

      setLoading(true);

      const data = await loginUser(
        username,
        password
      );

      localStorage.setItem(
        "token",
        data.token
      );

      navigate("/editor");

    } catch (err) {

      setError(
        err.response?.data?.msg ||
        "Login failed"
      );

    } finally {

      setLoading(false);
    }
  }

  return (
    <div>

      <h2>Login</h2>

      <form onSubmit={handleLogin}>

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
          type="submit"
          disabled={loading}
        >
          {
            loading
              ? "Logging in..."
              : "Login"
          }
        </button>

      </form>

      {
        error && (
          <p>{error}</p>
        )
      }

      <p>
        Don’t have an account?{" "}

        <Link to="/register">
          Register here
        </Link>

      </p>

    </div>
  );
}

export default Login;