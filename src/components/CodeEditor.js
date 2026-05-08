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
  const [editorLoaded, setEditorLoaded] = useState(false);
  const [useFallbackEditor, setUseFallbackEditor] = useState(false);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!editorLoaded) {
        setUseFallbackEditor(true);
      }
    }, 8000);

    return () => clearTimeout(timeoutId);
  }, [editorLoaded]);

  // Update code when initialValue changes, but only in readOnly mode
  useEffect(() => {
    if (readOnly) {
      console.log("Updating code in read-only mode:", initialValue);
      setCode(initialValue);
    }
  }, [initialValue, readOnly]);

  // Handle code changes
  const handleEditorChange = (value) => {
    const nextCode = value || "";

    setCode(nextCode);

    // If onCodeChange callback is provided, call it
    if (onCodeChange) {
      onCodeChange(nextCode);
    }

    // If not in read-only mode, emit code update to server
    if (!readOnly) {
      const socket = getSocket();
      socket.emit("code-update", { code: nextCode });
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
        {useFallbackEditor ? (
          <textarea
            className="h-full w-full resize-none bg-gray-950 p-4 font-mono text-sm text-gray-100 outline-none"
            value={code}
            onChange={(event) => handleEditorChange(event.target.value)}
            readOnly={readOnly}
            spellCheck={false}
          />
        ) : (
          <Editor
            height="100%"
            language={language}
            value={code}
            theme={theme}
            loading={
              <div className="flex h-full items-center justify-center bg-gray-950 text-gray-300">
                Loading editor...
              </div>
            }
            onMount={() => setEditorLoaded(true)}
            onChange={handleEditorChange}
            options={{
              readOnly,
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              fontSize: 14,
              automaticLayout: true,
            }}
          />
        )}
      </div>
    </div>
  );
}
