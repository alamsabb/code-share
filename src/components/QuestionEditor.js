"use client";

import { useState, useEffect } from "react";
import { getSocket } from "@/lib/socket";

export default function QuestionEditor({
  initialQuestion = "",
  isOwner = false,
}) {
  const [question, setQuestion] = useState(initialQuestion);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setQuestion(initialQuestion);
  }, [initialQuestion]);

  // Listen for question updates from the server
  useEffect(() => {
    const socket = getSocket();

    const handleQuestionUpdate = ({ question }) => {
      setQuestion(question);
    };

    socket.on("question-updated", handleQuestionUpdate);

    return () => {
      socket.off("question-updated", handleQuestionUpdate);
    };
  }, []);

  const handleSaveQuestion = () => {
    if (isOwner) {
      const socket = getSocket();
      socket.emit("update-question", { question });
      setIsEditing(false);
    }
  };

  if (!isOwner && !question) {
    return (
      <div className="bg-gray-800 text-white p-4 rounded-md">
        <p className="text-gray-400 italic">No question has been set yet.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 text-white p-4 rounded-md">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold">Problem Statement</h2>

        {isOwner && (
          <div>
            {isEditing ? (
              <button
                onClick={handleSaveQuestion}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
              >
                Save
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
              >
                Edit
              </button>
            )}
          </div>
        )}
      </div>

      {isEditing && isOwner ? (
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full h-40 p-2 bg-gray-700 text-white rounded resize-none"
          placeholder="Enter the problem statement or question here..."
        />
      ) : (
        <div className="bg-gray-700 p-3 rounded whitespace-pre-wrap">
          {question || "No question has been set yet."}
        </div>
      )}
    </div>
  );
}
