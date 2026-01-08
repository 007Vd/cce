import { useEffect, useState, useRef } from "react";
import Editor from "@monaco-editor/react";
import socket from "./socket/socket";

const ROOM_ID = "test-room-1";
const DEBOUNCE_DELAY = 300;

function App() {
  const [code, setCode] = useState("");
  const [userCount, setUserCount] = useState(1);
  const [language, setLanguage] = useState("javascript");

  const isRemoteUpdate = useRef(false);
  const debounceTimer = useRef(null);

  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const remoteDecorations = useRef({});
  const remoteSelections = useRef({});


  /* ================= SOCKET SETUP ================= */
  useEffect(() => {
    socket.on("language-update", (newLanguage) => {
      console.log("Language update received:", newLanguage);
      setLanguage(newLanguage);
    });

    socket.on("code-update", (newCode) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socket.on("room-users", ({ count }) => {
      setUserCount(count);
    });
    socket.on("selection-update", ({ socketId, selection, color }) => {
  if (!editorRef.current || !monacoRef.current) return;

  const editor = editorRef.current;
  const monaco = monacoRef.current;

  const decorations = [
    {
      range: new monaco.Range(
        selection.startLineNumber,
        selection.startColumn,
        selection.endLineNumber,
        selection.endColumn
      ),
      options: {
        className: "remote-selection",
      },
    },
  ];

  remoteSelections.current[socketId] = editor.deltaDecorations(
    remoteSelections.current[socketId] || [],
    decorations
  );

  injectSelectionStyle(socketId, color);
});


   socket.on("cursor-update", ({ socketId, position, color }) => {
  if (!editorRef.current || !monacoRef.current) return;

  const editor = editorRef.current;
  const monaco = monacoRef.current;

  const decorations = [
    {
      range: new monaco.Range(
        position.lineNumber,
        position.column,
        position.lineNumber,
        position.column
      ),
      options: {
        className: "remote-cursor",
        beforeContentClassName: `cursor-${socketId}`,
      },
    },
  ];

  remoteDecorations.current[socketId] = editor.deltaDecorations(
    remoteDecorations.current[socketId] || [],
    decorations
  );

  // 🔴 dynamically inject CSS for this user
  injectCursorStyle(socketId, color);
});


    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
      socket.emit("join-room", ROOM_ID);
    });

    return () => {
      socket.off("language-update");
      socket.off("code-update");
      socket.off("room-users");
      socket.off("cursor-update");
      socket.off("selection-update");
      socket.off("connect");
    };
  }, []);

  /* ================= MONACO MOUNT ================= */
  const handleEditorDidMount = (editor, monaco) => {
    console.log("Monaco mounted ✅");

    editorRef.current = editor;
    monacoRef.current = monaco;

    // 🔴 ATTACH CURSOR EMIT HERE (CORRECT PLACE)
    editor.onDidChangeCursorPosition((e) => {
      console.log("EMIT cursor:", e.position);

      socket.emit("cursor-change", {
        roomId: ROOM_ID,
        position: e.position,
      });
      editor.onDidChangeCursorSelection((e) => {
  socket.emit("selection-change", {
    roomId: ROOM_ID,
    selection: e.selection,
  });
});

    });
  };

  /* ================= LANGUAGE ================= */
  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value;

    socket.emit("language-change", {
      roomId: ROOM_ID,
      language: newLanguage,
    });
  };

  /* ================= CODE CHANGE ================= */
  const handleEditorChange = (value) => {
    if (value === undefined) return;

    setCode(value);

    if (isRemoteUpdate.current) {
      isRemoteUpdate.current = false;
      return;
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      socket.emit("code-change", {
        roomId: ROOM_ID,
        code: value,
      });
    }, DEBOUNCE_DELAY);
  };
  const injectSelectionStyle = (socketId, color) => {
  const styleId = `selection-style-${socketId}`;
  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.innerHTML = `
    .remote-selection {
      background-color: ${color}55;
    }
  `;
  document.head.appendChild(style);
};

  const injectCursorStyle = (socketId, color) => {
  const styleId = `cursor-style-${socketId}`;
  if (document.getElementById(styleId)) return;

  const style = document.createElement("style");
  style.id = styleId;
  style.innerHTML = `
    .cursor-${socketId} {
      border-left: 3px solid ${color};
      margin-left: -1px;
    }
  `;
  document.head.appendChild(style);
};


  /* ================= UI ================= */
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          height: "48px",
          padding: "0 1rem",
          background: "#1e1e1e",
          color: "#ffffff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "14px",
        }}
      >
        <div style={{ display: "flex", gap: "1rem" }}>
          <span>Room: {ROOM_ID}</span>
          <span>Users online: {userCount}</span>
        </div>

        <select
          value={language}
          onChange={handleLanguageChange}
          style={{
            background: "#1e1e1e",
            color: "#ffffff",
            border: "1px solid #444",
            padding: "4px 8px",
            borderRadius: "4px",
          }}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
        </select>
      </div>

      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          language={language}
          theme="vs-dark"
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}

export default App;
