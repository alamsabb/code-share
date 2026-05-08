"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { initSocket } from "@/lib/socket";

export default function Home() {
  const [activeTab, setActiveTab] = useState("create");
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  // Initialize socket on page load
  useEffect(() => {
    try {
      const socket = initSocket();
      socket.on("connect", () => console.log("Socket connected:", socket.id));
      socket.on("connect_error", (err) => {
        console.error("Socket connection error:", err.message);
        setError(`Connection error: ${err.message}.`);
      });
      return () => {
        socket.off("connect");
        socket.off("connect_error");
      };
    } catch (err) {
      console.error("Failed to initialize socket:", err);
      setError(`Failed to initialize connection: ${err.message}`);
    }
  }, []);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    router.push(`/create?username=${encodeURIComponent(username)}`);
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!username.trim() || !roomId.trim()) {
      setError("Please enter both a username and a room code");
      return;
    }
    router.push(
      `/room/${roomId.toUpperCase()}?username=${encodeURIComponent(username)}`
    );
  };

  const handleTabChange = (tab) => {
    setError("");
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="bg-gray-800 p-4 shadow-md">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold">CodeShare</h1>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-4xl w-full mx-auto grid md:grid-cols-2 gap-8 items-start">
          {/* Left Card: Welcome Information */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">
              Welcome to CodeShare
            </h2>
            <p className="mb-6 text-gray-300">
              CodeShare is a real-time code sharing platform that allows you to
              create rooms, invite others, and collaborate on code together.
              Perfect for interviews, teaching, and pair programming.
            </p>
            <div className="space-y-4">
              <div className="flex items-center">
                <div className="bg-blue-600 p-2 rounded-full mr-3">
                  {/* Plus Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span>Create a room and share the code</span>
              </div>
              <div className="flex items-center">
                <div className="bg-green-600 p-2 rounded-full mr-3">
                  {/* Users Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                </div>
                <span>Join existing rooms with a code</span>
              </div>
              <div className="flex items-center">
                <div className="bg-purple-600 p-2 rounded-full mr-3">
                  {/* Code Icon */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <span>Real-time code editing and collaboration</span>
              </div>
            </div>
          </div>

          {/* Right Card: Tabbed Form */}
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex bg-gray-700 rounded-lg p-1 mb-6">
              <button
                onClick={() => handleTabChange("create")}
                className={`w-1/2 mx-2 p-2 rounded-md transition-colors duration-300 ${
                  activeTab === "create"
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-300 hover:bg-gray-600"
                }`}
              >
                Create Room
              </button>
              <button
                onClick={() => handleTabChange("join")}
                className={`w-1/2 mx-2 p-2 rounded-md transition-colors duration-300 ${
                  activeTab === "join"
                    ? "bg-green-600 text-white shadow"
                    : "text-gray-300 hover:bg-gray-600"
                }`}
              >
                Join Room
              </button>
            </div>

            <form
              className="space-y-6"
              onSubmit={
                activeTab === "create" ? handleCreateRoom : handleJoinRoom
              }
            >
              {error && (
                <div className="bg-red-600 text-white p-3 rounded text-center">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="username" className="block mb-2 font-medium">
                  Your Name
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full p-3 bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your name"
                  required
                />
              </div>

              {/* Join Room Content */}
              {activeTab === "join" && (
                <div className="animate-fade-in space-y-6">
                  <div>
                    <label htmlFor="roomId" className="block mb-2 font-medium">
                      Room Code
                    </label>
                    <input
                      type="text"
                      id="roomId"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                      className="w-full p-3 bg-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Enter room code"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded transition shadow-lg"
                  >
                    Join Room
                  </button>
                </div>
              )}

              {/* Create Room Content */}
              {activeTab === "create" && (
                <div className="animate-fade-in space-y-6">
                  <div className="text-center text-gray-400">
                    <p>
                      Enter your name and click below to generate a new room.
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded transition shadow-lg"
                  >
                    Create a New Room
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 p-4 text-center text-gray-400">
        <p>© {new Date().getFullYear()} CodeShare. All rights reserved.</p>
      </footer>
    </div>
  );
}
