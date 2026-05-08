"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { initSocket, createRoom, joinRoom } from "@/lib/socket";

function CreateRoomContent() {
  const [isCreating, setIsCreating] = useState(true);
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams.get("username") || "";

  useEffect(() => {
    if (!username) {
      router.push("/");
      return;
    }

    // Initialize socket connection
    const socket = initSocket();

    // Create a new room
    const createNewRoom = async () => {
      try {
        // Make sure socket is initialized and connected
        const socket = initSocket();

        // Wait for socket to connect if it's not already connected
        if (!socket.connected) {
          console.log("Socket not connected, waiting for connection...");
          await new Promise((resolve, reject) => {
            const onConnect = () => {
              console.log("Socket connected, proceeding to create room");
              socket.off("connect", onConnect);
              socket.off("connect_error", onConnectError);
              resolve();
            };

            const onConnectError = (err) => {
              console.error("Socket connection error:", err);
              socket.off("connect", onConnect);
              socket.off("connect_error", onConnectError);
              reject(err);
            };

            socket.on("connect", onConnect);
            socket.on("connect_error", onConnectError);

            // Set a timeout in case the socket never connects
            setTimeout(() => {
              socket.off("connect", onConnect);
              socket.off("connect_error", onConnectError);
              reject(new Error("Timeout waiting for socket connection"));
            }, 5000);
          });
        }

        const { roomId, userId } = await createRoom(username);
        console.log("Room created with ID:", roomId);
        setRoomId(roomId);

        // Navigate to the room directly since we're already joined via create-room
        // router.push(`/room/${roomId}?username=${encodeURIComponent(username)}`);
        setIsCreating(false);
      } catch (error) {
        console.error("Failed to create room:", error);
        setError(
          typeof error === "string"
            ? error
            : error.message || "Failed to create room. Please try again."
        );
        setIsCreating(false);
      }
    };

    createNewRoom();

    return () => {
      // Cleanup if needed
    };
  }, [username, router]);

  const handleEnterRoom = () => {
    router.push(`/room/${roomId}?username=${encodeURIComponent(username)}`);
  };

  const handleCopyRoomId = () => {
    navigator.clipboard.writeText(roomId);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="bg-gray-800 p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">CodeShare</h1>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-4">
        <div className="max-w-md w-full mx-auto bg-gray-800 p-8 rounded-lg shadow-lg">
          {isCreating ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">Creating Room</h2>
              <div className="flex justify-center mb-4">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
              <p className="text-gray-300">
                Please wait while we create your room...
              </p>
            </div>
          ) : error ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">Error</h2>
              <div className="bg-red-600 text-white p-4 rounded mb-6">
                {error}
              </div>
              <button
                onClick={() => router.push("/")}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition"
              >
                Go Back
              </button>
            </div>
          ) : (
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">Room Created!</h2>
              <p className="mb-6 text-gray-300">
                Your room has been created. Share this code with others to
                invite them to join.
              </p>

              <div className="bg-gray-700 p-4 rounded-lg mb-6 flex items-center justify-between">
                <span className="text-2xl font-mono font-bold">{roomId}</span>
                <button
                  onClick={handleCopyRoomId}
                  className="bg-gray-600 hover:bg-gray-500 p-2 rounded"
                  title="Copy to clipboard"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                    <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                  </svg>
                </button>
              </div>

              <p className="text-gray-300 mb-4">Redirecting to room...</p>

              <button
                onClick={handleEnterRoom}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded transition"
              >
                Enter Room Now
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-gray-800 p-4 text-center text-gray-400">
        <p>© {new Date().getFullYear()} CodeShare. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function CreateRoom() {
  return (
    <Suspense fallback={null}>
      <CreateRoomContent />
    </Suspense>
  );
}
