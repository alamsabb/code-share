import { io } from "socket.io-client";

// We'll initialize the socket connection when needed
let socket;

/**
 * Initialize the socket connection to the backend server
 * @returns {Object} - The socket instance
 */
export const initSocket = () => {
  // If we already have a connected socket, return it
  if (socket && socket.connected) {
    console.log("Reusing existing socket connection:", socket.id);
    return socket;
  }

  const socketUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

  console.log("Connecting to Socket.IO server at:", socketUrl);

  try {
    // Create socket with minimal configuration
    socket = io(socketUrl, {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 5000,
    });

    // Add connection event handlers
    socket.on("connect", () => {
      console.log("Socket connected successfully:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });

    return socket;
  } catch (error) {
    console.error("Error initializing socket:", error);
    throw error;
  }
};

/**
 * Get the socket instance, initializing it if necessary
 * @returns {Object} - The socket instance
 */
export const getSocket = () => {
  if (!socket || !socket.connected) {
    return initSocket();
  }
  return socket;
};

/**
 * Join a room
 * @param {string} roomId - The ID of the room to join
 * @param {string} username - The username to join with
 * @returns {Promise} - Resolves with room data or rejects with error
 */
export const joinRoom = (roomId, username) => {
  const socket = getSocket();

  return new Promise((resolve, reject) => {
    if (!socket) {
      console.error("Socket not initialized");
      reject(new Error("Socket not initialized"));
      return;
    }

    if (!socket.connected) {
      console.error("Socket not connected");
      reject(new Error("Socket not connected"));
      return;
    }

    // Set up event handlers for this specific join operation
    const onRoomJoined = (data) => {
      console.log("Room joined successfully:", data);
      socket.off("room-joined", onRoomJoined);
      socket.off("error", onError);
      resolve(data);
    };

    const onError = (error) => {
      console.error("Error joining room:", error);
      socket.off("room-joined", onRoomJoined);
      socket.off("error", onError);
      reject(error);
    };

    // Listen for room joined event
    socket.on("room-joined", onRoomJoined);
    socket.on("error", onError);

    // Emit join room event
    console.log(`Attempting to join room ${roomId} as ${username}`);
    socket.emit("join-room", { roomId, username });

    // Set a timeout in case the server doesn't respond
    const timeoutId = setTimeout(() => {
      socket.off("room-joined", onRoomJoined);
      socket.off("error", onError);
      reject(new Error(`Timeout joining room ${roomId}`));
    }, 10000);
  });
};

/**
 * Create a new room
 * @param {string} username - The username to create the room with
 * @returns {Promise} - Resolves with room data or rejects with error
 */
export const createRoom = (username) => {
  const socket = getSocket();

  return new Promise((resolve, reject) => {
    if (!socket) {
      console.error("Socket not initialized");
      reject(new Error("Socket not initialized"));
      return;
    }

    if (!socket.connected) {
      console.error("Socket not connected");
      reject(new Error("Socket not connected"));
      return;
    }

    // Set up event handlers for this specific create operation
    const onRoomCreated = (data) => {
      console.log("Room created successfully:", data);
      socket.off("room-created", onRoomCreated);
      socket.off("error", onError);
      resolve(data);
    };

    const onError = (error) => {
      console.error("Error creating room:", error);
      socket.off("room-created", onRoomCreated);
      socket.off("error", onError);
      reject(error);
    };

    // Listen for room created event
    socket.on("room-created", onRoomCreated);
    socket.on("error", onError);

    // Emit create room event
    console.log(`Attempting to create room as ${username}`);
    socket.emit("create-room", { username });

    // Set a timeout in case the server doesn't respond
    const timeoutId = setTimeout(() => {
      socket.off("room-created", onRoomCreated);
      socket.off("error", onError);
      reject(new Error("Timeout creating room"));
    }, 10000);
  });
};
