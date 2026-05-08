"use client";

import { useState } from "react";

export default function UserList({
  users,
  currentUserId,
  isOwner,
  onUserSelect,
}) {
  const [selectedUserId, setSelectedUserId] = useState(null);

  const handleUserSelect = (userId) => {
    setSelectedUserId(userId);
    if (onUserSelect) {
      onUserSelect(userId);
    }
  };

  return (
    <div className="bg-gray-800 text-white p-4 rounded-md">
      <h2 className="text-xl font-bold mb-4">Users in Room</h2>

      <ul className="space-y-2">
        {users.map((user, index) => (
          <li
            key={`${user.id}-${index}`}
            className={`
              p-2 rounded cursor-pointer flex items-center justify-between
              ${
                user.id === currentUserId
                  ? "bg-blue-700"
                  : selectedUserId === user.id
                  ? "bg-gray-700"
                  : "hover:bg-gray-700"
              }
            `}
            onClick={() =>
              isOwner && user.id !== currentUserId && handleUserSelect(user.id)
            }
          >
            <div className="flex items-center">
              <span className="font-medium">{user.username}</span>
              {user.id === currentUserId && (
                <span className="ml-2 text-xs bg-blue-500 px-1 rounded">
                  You
                </span>
              )}
            </div>

            {isOwner && user.id !== currentUserId && (
              <button
                className="text-xs bg-gray-600 hover:bg-gray-500 px-2 py-1 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUserSelect(user.id);
                }}
              >
                View Code
              </button>
            )}
          </li>
        ))}
      </ul>

      {users.length === 0 && (
        <p className="text-gray-400 text-center py-2">No users in the room</p>
      )}
    </div>
  );
}
