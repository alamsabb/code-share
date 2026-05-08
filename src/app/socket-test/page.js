"use client";

import { useEffect, useState } from "react";
import { initSocket } from "@/lib/socket";

export default function SocketTest() {
  const [status, setStatus] = useState("Initializing...");
  const [socketId, setSocketId] = useState(null);
  const [error, setError] = useState(null);
  const [backendUrl, setBackendUrl] = useState("");
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs((prevLogs) => [
      ...prevLogs,
      `${new Date().toISOString()}: ${message}`,
    ]);
  };

  useEffect(() => {
    // Get the backend URL from environment variable
    const url = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
    setBackendUrl(url);
    addLog(`Attempting to connect to backend at: ${url}`);

    // Initialize socket connection
    try {
      const socket = initSocket();

      socket.on("connect", () => {
        setStatus("Connected");
        setSocketId(socket.id);
        setError(null);
        addLog(`Connected successfully with socket ID: ${socket.id}`);
      });

      socket.on("connect_error", (err) => {
        setStatus("Connection Error");
        setError(err.message);
        setConnectionAttempts((prev) => prev + 1);
        addLog(`Connection error: ${err.message}`);
        console.error("Socket connection error:", err);
      });

      socket.on("disconnect", (reason) => {
        setStatus(`Disconnected: ${reason}`);
        setSocketId(null);
        addLog(`Disconnected: ${reason}`);
      });

      // Test event to check if we can send and receive events
      socket.emit("test-event", { message: "Hello from client" });
      socket.on("test-response", (data) => {
        addLog(`Received test response: ${JSON.stringify(data)}`);
      });

      // Clean up on unmount
      return () => {
        addLog("Cleaning up socket connection");
        socket.disconnect();
      };
    } catch (err) {
      setStatus("Initialization Error");
      setError(err.message);
      addLog(`Initialization error: ${err.message}`);
      console.error("Socket initialization error:", err);
    }
  }, []);

  // Function to manually test the connection
  const testConnection = () => {
    try {
      const socket = initSocket();
      addLog("Manually testing connection...");
      socket.emit("test-event", { message: "Manual test from client" });
    } catch (err) {
      addLog(`Manual test error: ${err.message}`);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Socket.IO Connection Test</h1>

      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="text-lg font-semibold mb-2">Connection Status</h2>
        <p>
          <span className="font-medium">Status:</span>{" "}
          <span
            className={
              status === "Connected" ? "text-green-600" : "text-red-600"
            }
          >
            {status}
          </span>
        </p>
        {socketId && (
          <p>
            <span className="font-medium">Socket ID:</span> {socketId}
          </p>
        )}
        <p>
          <span className="font-medium">Connection Attempts:</span>{" "}
          {connectionAttempts}
        </p>
        {error && (
          <p className="text-red-600">
            <span className="font-medium">Error:</span> {error}
          </p>
        )}
        <button
          onClick={testConnection}
          className="mt-2 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Test Connection
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="text-lg font-semibold mb-2">Configuration</h2>
        <p>
          <span className="font-medium">Backend URL:</span> {backendUrl}
        </p>
        <p>
          <span className="font-medium">Socket.IO Path:</span> /socket.io
          (default)
        </p>
      </div>

      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="text-lg font-semibold mb-2">Connection Logs</h2>
        <div className="bg-black text-green-400 p-2 rounded font-mono text-sm h-40 overflow-y-auto">
          {logs.length === 0 ? (
            <p>No logs yet...</p>
          ) : (
            logs.map((log, index) => <div key={index}>{log}</div>)
          )}
        </div>
      </div>

      <div className="bg-gray-100 p-4 rounded">
        <h2 className="text-lg font-semibold mb-2">Troubleshooting</h2>
        <ul className="list-disc pl-5">
          <li>Make sure the backend server is running</li>
          <li>Check that CORS is properly configured on the backend</li>
          <li>Verify that the backend URL is correct in .env.local</li>
          <li>Check browser console for detailed error messages</li>
          <li>
            Try accessing {backendUrl}/socket-test directly in your browser
          </li>
          <li>
            Check if the backend server has Socket.IO installed and configured
          </li>
        </ul>
      </div>
    </div>
  );
}
