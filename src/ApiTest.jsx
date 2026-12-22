
import { useEffect, useState } from "react";

export default function ApiTest() {
  const [status, setStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch("http://localhost:5001/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => setStatus(data.message))
      .catch((error) => {
        console.error("HelpHive API error:", error);
        setStatus("Backend connection failed");
      });
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        padding: "12px 16px",
        background: "#fff",
        color: "#222",
        border: "1px solid #ddd",
        borderRadius: 8,
        boxShadow: "0 4px 12px #0001",
        zIndex: 9999,
      }}
    >
      <strong>API status:</strong> {status}
    </div>
  );
}
