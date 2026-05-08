"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import CodeEditor from "@/components/CodeEditor";
import UserList from "@/components/UserList";
import QuestionEditor from "@/components/QuestionEditor";
import { initSocket, joinRoom } from "@/lib/socket";

function RoomContent() {
  const [isJoining, setIsJoining] = useState(true);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const [isOwner, setIsOwner] = useState(false);
  const [userId, setUserId] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userCode, setUserCode] = useState({});
  const [question, setQuestion] = useState("");

  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const roomId = params.id;
  const username = searchParams.get("username") || "";

  useEffect(() => {
    if (!username || !roomId) {
      router.push("/");
      return;
    }

    // Initialize socket connection
    const socket = initSocket();

    // Join the room
    const joinExistingRoom = async () => {
      try {
        // Make sure socket is initialized and connected
        const socket = initSocket();

        // Wait for socket to connect if it's not already connected
        if (!socket.connected) {
          console.log("Socket not connected, waiting for connection...");
          await new Promise((resolve, reject) => {
            const onConnect = () => {
              console.log("Socket connected, proceeding to join room");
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

        console.log(`Joining room ${roomId} as ${username}`);
        const data = await joinRoom(roomId, username);
        console.log("Room joined successfully:", data);

        setUserId(data.userId);
        setIsOwner(data.isOwner);
        setIsJoining(false);
      } catch (error) {
        console.error("Failed to join room:", error);
        setError(
          typeof error === "string"
            ? error
            : error.message || "Failed to join room. Please try again."
        );
        setIsJoining(false);
      }
    };

    joinExistingRoom();

    // Handle room data
    const handleRoomData = (data) => {
      console.log("Received room data:", data);

      // Ensure users array has unique IDs
      if (data.users && Array.isArray(data.users)) {
        // Use a Map to deduplicate users by ID
        const uniqueUsers = Array.from(
          new Map(data.users.map((user) => [user.id, user])).values()
        );

        if (uniqueUsers.length !== data.users.length) {
          console.log(
            `Removed ${data.users.length - uniqueUsers.length} duplicate users`
          );
        }

        setUsers(uniqueUsers);
      } else {
        setUsers([]);
      }

      setQuestion(data.question || "");
    };

    // Handle user joined
    const handleUserJoined = ({ user }) => {
      console.log("User joined:", user);
      setUsers((prevUsers) => {
        // Check if user already exists in the array
        const userExists = prevUsers.some(
          (existingUser) => existingUser.id === user.id
        );

        // If user already exists, don't add them again
        if (userExists) {
          console.log(
            `User ${user.id} already exists in the users array, not adding again`
          );
          return prevUsers;
        }

        // Otherwise, add the new user
        return [...prevUsers, user];
      });
    };

    // Handle user left
    const handleUserLeft = ({ userId }) => {
      console.log("User left:", userId);
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));

      // If the selected user left, reset selection
      if (selectedUserId === userId) {
        setSelectedUserId(null);
      }
    };

    // Handle user code update (for room owner)
    const handleUserCodeUpdate = ({ userId: updatedUserId, code }) => {
      console.log(`Received code update from user ${updatedUserId}`);

      // Update the code in our state
      setUserCode((prev) => ({
        ...prev,
        [updatedUserId]: code,
      }));
    };

    // Handle question update
    const handleQuestionUpdate = ({ question }) => {
      console.log("Question updated:", question);
      setQuestion(question);
    };

    // Handle owner assignment (if current owner leaves)
    const handleOwnerAssigned = () => {
      console.log("You are now the room owner");
      setIsOwner(true);
    };

    socket.on("room-data", handleRoomData);
    socket.on("user-joined", handleUserJoined);
    socket.on("user-left", handleUserLeft);
    socket.on("user-code-update", handleUserCodeUpdate);
    socket.on("question-updated", handleQuestionUpdate);
    socket.on("owner-assigned", handleOwnerAssigned);

    return () => {
      socket.off("room-data", handleRoomData);
      socket.off("user-joined", handleUserJoined);
      socket.off("user-left", handleUserLeft);
      socket.off("user-code-update", handleUserCodeUpdate);
      socket.off("question-updated", handleQuestionUpdate);
      socket.off("owner-assigned", handleOwnerAssigned);
    };
  }, [username, roomId, router, selectedUserId]);

  const handleUserSelect = (userId) => {
    setSelectedUserId(userId);
  };

  const handleLeaveRoom = () => {
    router.push("/");
  };

  if (isJoining) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <header className="bg-gray-800 p-4 shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold">CodeShare</h1>
          </div>
        </header>

        <main className="flex-grow flex items-center justify-center p-4">
          <div className="max-w-md w-full mx-auto bg-gray-800 p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-2xl font-bold mb-4">Joining Room</h2>
            <div className="flex justify-center mb-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
            <p className="text-gray-300">
              Please wait while we connect you to the room...
            </p>
          </div>
        </main>

        <footer className="bg-gray-800 p-4 text-center text-gray-400">
          <p>© {new Date().getFullYear()} CodeShare. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col">
        <header className="bg-gray-800 p-4 shadow-md">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold">CodeShare</h1>
          </div>
        </header>

        <main className="flex-grow flex items-center justify-center p-4">
          <div className="max-w-md w-full mx-auto bg-gray-800 p-8 rounded-lg shadow-lg text-center">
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
        </main>

        <footer className="bg-gray-800 p-4 text-center text-gray-400">
          <p>© {new Date().getFullYear()} CodeShare. All rights reserved.</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="bg-gray-800 p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold mr-4">CodeShare</h1>
            <div className="bg-gray-700 px-3 py-1 rounded-full text-sm">
              Room: <span className="font-mono font-bold">{roomId}</span>
            </div>
          </div>

          <button
            onClick={handleLeaveRoom}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Leave Room
          </button>
        </div>
      </header>

      <main className="flex-grow p-4 container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <UserList
                users={users}
                currentUserId={userId}
                isOwner={isOwner}
                onUserSelect={handleUserSelect}
              />

              <QuestionEditor initialQuestion={question} isOwner={isOwner} />
            </div>
          </div>

          <div className="lg:col-span-3 h-[calc(100vh-12rem)]">
            {selectedUserId ? (
              <div className="h-full">
                <div className="bg-gray-800 p-2 mb-2 rounded-t-md">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold">
                      Viewing code of:{" "}
                      {users.find((u) => u.id === selectedUserId)?.username ||
                        "User"}
                    </h2>
                    <button
                      onClick={() => setSelectedUserId(null)}
                      className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-sm"
                    >
                      Back to My Code
                    </button>
                  </div>
                </div>

                <div className="h-[calc(100%-3rem)]">
                  <CodeEditor
                    readOnly={true}
                    initialValue={userCode[selectedUserId] || ""}
                    key={`view-${selectedUserId}`}
                  />
                </div>
              </div>
            ) : (
              <div className="h-full">
                <CodeEditor
                  initialValue={userCode[userId] || ""}
                  readOnly={false}
                  key={`edit-${userId}`}
                  onCodeChange={(newCode) => {
                    setUserCode((prev) => ({
                      ...prev,
                      [userId]: newCode,
                    }));
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 p-4 text-center text-gray-400">
        <p>© {new Date().getFullYear()} CodeShare. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function Room() {
  return (
    <Suspense fallback={null}>
      <RoomContent />
    </Suspense>
  );
}
