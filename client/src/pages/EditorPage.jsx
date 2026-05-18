import { useEffect, useState, useRef } from "react";
import Editor from "@monaco-editor/react";

import socket from "../socket/socket";

import SOCKET_EVENTS from "../constants/socketEvents";

import {
  injectCursorStyle,
  injectSelectionStyle,
} from "../utils/editorStyles";

const ROOM_ID = "test-room-1";
const DEBOUNCE_DELAY = 300;

function EditorPage() {

  const [code, setCode] = useState("");

  const [language, setLanguage] =
    useState("javascript");

  const [userCount, setUserCount] =
    useState(1);

  const isRemoteUpdate = useRef(false);

  const debounceTimer = useRef(null);

  const editorRef = useRef(null);
  const monacoRef = useRef(null);

  const remoteCursors = useRef({});
  const remoteSelections = useRef({});

  /* ================= CONNECT ================= */

  useEffect(() => {

    const token =
      localStorage.getItem("token");

    socket.auth = { token };

    socket.connect();

    socket.on(
      SOCKET_EVENTS.CONNECTION,
      () => {

        console.log(
          "SOCKET CONNECTED:",
          socket.id
        );

        socket.emit(
          SOCKET_EVENTS.JOIN_ROOM,
          ROOM_ID
        );
      }
    );

    socket.on(
      "connect_error",
      (err) => {
        console.error(
          "SOCKET ERROR:",
          err.message
        );
      }
    );

    return () => {

      socket.off(
        SOCKET_EVENTS.CONNECTION
      );

      socket.off("connect_error");

      socket.disconnect();
    };

  }, []);

  /* ================= SOCKET LISTENERS ================= */

  useEffect(() => {

    socket.on(
      SOCKET_EVENTS.ROOM_USERS,
      ({ count }) => {
        setUserCount(count);
      }
    );

    socket.on(
      SOCKET_EVENTS.LANGUAGE_UPDATE,
      (lang) => {
        setLanguage(lang);
      }
    );

    socket.on(
      SOCKET_EVENTS.CODE_UPDATE,
      (newCode) => {

        isRemoteUpdate.current = true;

        setCode(newCode);
      }
    );

    socket.on(
      SOCKET_EVENTS.CURSOR_UPDATE,
      ({ socketId, position, color }) => {

        if (
          !editorRef.current ||
          !monacoRef.current
        ) {
          return;
        }

        const editor =
          editorRef.current;

        const monaco =
          monacoRef.current;

        const decorations = [
          {
            range: new monaco.Range(
              position.lineNumber,
              position.column,
              position.lineNumber,
              position.column
            ),

            options: {
              beforeContentClassName:
                `cursor-${socketId}`,
            },
          },
        ];

        remoteCursors.current[socketId] =
          editor.deltaDecorations(
            remoteCursors.current[socketId] || [],
            decorations
          );

        injectCursorStyle(
          socketId,
          color
        );
      }
    );

    socket.on(
      SOCKET_EVENTS.SELECTION_UPDATE,
      ({
        socketId,
        selection,
        color,
      }) => {

        if (
          !editorRef.current ||
          !monacoRef.current
        ) {
          return;
        }

        const editor =
          editorRef.current;

        const monaco =
          monacoRef.current;

        const decorations = [
          {
            range: new monaco.Range(
              selection.startLineNumber,
              selection.startColumn,
              selection.endLineNumber,
              selection.endColumn
            ),

            options: {
              className:
                `remote-selection-${socketId}`,
            },
          },
        ];

        remoteSelections.current[socketId] =
          editor.deltaDecorations(
            remoteSelections.current[socketId] || [],
            decorations
          );

        injectSelectionStyle(
          socketId,
          color
        );
      }
    );

    return () => {

      socket.off(
        SOCKET_EVENTS.ROOM_USERS
      );

      socket.off(
        SOCKET_EVENTS.LANGUAGE_UPDATE
      );

      socket.off(
        SOCKET_EVENTS.CODE_UPDATE
      );

      socket.off(
        SOCKET_EVENTS.CURSOR_UPDATE
      );

      socket.off(
        SOCKET_EVENTS.SELECTION_UPDATE
      );
    };

  }, []);

  /* ================= MONACO ================= */

  const handleEditorDidMount = (
    editor,
    monaco
  ) => {

    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.onDidChangeCursorPosition(
      (e) => {

        socket.emit(
          SOCKET_EVENTS.CURSOR_CHANGE,
          {
            roomId: ROOM_ID,
            position: e.position,
          }
        );
      }
    );

    editor.onDidChangeCursorSelection(
      (e) => {

        socket.emit(
          SOCKET_EVENTS.SELECTION_CHANGE,
          {
            roomId: ROOM_ID,
            selection: e.selection,
          }
        );
      }
    );
  };

  /* ================= CODE ================= */

  const handleEditorChange = (
    value
  ) => {

    if (value === undefined) {
      return;
    }

    setCode(value);

    if (isRemoteUpdate.current) {

      isRemoteUpdate.current = false;

      return;
    }

    clearTimeout(
      debounceTimer.current
    );

    debounceTimer.current =
      setTimeout(() => {

        socket.emit(
          SOCKET_EVENTS.CODE_CHANGE,
          {
            roomId: ROOM_ID,
            code: value,
          }
        );

      }, DEBOUNCE_DELAY);
  };

  const handleLanguageChange = (
    e
  ) => {

    socket.emit(
      SOCKET_EVENTS.LANGUAGE_CHANGE,
      {
        roomId: ROOM_ID,
        language: e.target.value,
      }
    );
  };

  

  /* ================= UI ================= */

  return (

    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >

      <div
        style={{
          height: "48px",
          background: "#1e1e1e",
          color: "#fff",
          display: "flex",
          justifyContent: "space-between",
          padding: "0 1rem",
          alignItems: "center",
        }}
      >

        <span>
          Room: {ROOM_ID}
        </span>

        <span>
          Users: {userCount}
        </span>

        <select
          value={language}
          onChange={
            handleLanguageChange
          }
        >

          <option value="javascript">
            JavaScript
          </option>

          <option value="python">
            Python
          </option>

          <option value="cpp">
            C++
          </option>

        </select>

      </div>

      <Editor
        key={language}
        height="100%"
        language={language}
        theme="vs-dark"
        value={code}
        onChange={
          handleEditorChange
        }
        onMount={
          handleEditorDidMount
        }
        options={{
          fontSize: 14,
          minimap: {
            enabled: false,
          },
        }}
      />

    </div>
  );
}

export default EditorPage;