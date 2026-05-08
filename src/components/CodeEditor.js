"use client";

import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { getSocket } from "@/lib/socket";

export default function CodeEditor({
  readOnly = false,
  initialValue = "",
  onCodeChange,
  userId,
}) {
  const [code, setCode] = useState(initialValue);
  const [language, setLanguage] = useState("javascript");
  const [theme, setTheme] = useState("vs-dark");

  // Update code when initialValue changes, but only in readOnly mode
  useEffect(() => {
    if (readOnly) {
      console.log("Updating code in read-only mode:", initialValue);
      setCode(initialValue);
    }
  }, [initialValue, readOnly]);

  // Handle code changes
  const handleEditorChange = (value) => {
    setCode(value);

    // If onCodeChange callback is provided, call it
    if (onCodeChange) {
      onCodeChange(value);
    }

    // If not in read-only mode, emit code update to server
    if (!readOnly) {
      const socket = getSocket();
      socket.emit("code-update", { code: value });
    }
  };

  // Handle language change
  const handleLanguageChange = (e) => {
    setLanguage(e.target.value);
  };

  // Handle theme change
  const handleThemeChange = (e) => {
    setTheme(e.target.value);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-2 p-2 bg-gray-800 text-white rounded-t-md">
        <div className="flex items-center space-x-2">
          <select
            value={language}
            onChange={handleLanguageChange}
            className="bg-gray-700 text-white px-2 py-1 rounded"
            disabled={readOnly}
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="csharp">C#</option>
            <option value="cpp">C++</option>
          </select>

          <select
            value={theme}
            onChange={handleThemeChange}
            className="bg-gray-700 text-white px-2 py-1 rounded"
          >
            <option value="vs-dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>

        {readOnly && (
          <div className="text-yellow-400 text-sm">Read-only mode</div>
        )}
      </div>

      <div className="flex-grow border border-gray-700 rounded-b-md overflow-hidden">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme={theme}
          onChange={handleEditorChange}
          options={{
            readOnly,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            fontSize: 14,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
