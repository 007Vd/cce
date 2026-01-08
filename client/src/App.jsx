import { useEffect, useState } from "react";

function App() {
  const [status, setStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch("http://localhost:3001/api/health")
      .then((res) => res.json())
      .then((data) => setStatus(data.message))
      .catch((err) => {
        console.error(err);
        setStatus("Backend not reachable");
      });
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Collaborative Code Editor</h1>
      <p>{status}</p>
    </div>
  );
}

export default App;
