'use client';

import { useRef, useEffect } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { Socket } from 'socket.io-client';
import { useEditorStore } from '@/app/store/editorStore';
import { useCodeSync } from '@/app/hooks/useCodeSync';

interface CodeEditorProps {
  sessionId: string;
  socket: Socket | null;
}

export default function CodeEditor({ sessionId, socket }: CodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const { code, language, theme, fontSize, cursors } = useEditorStore();
  const { emitCodeChange, emitCursorMove } = useCodeSync({ socket, sessionId });

  const handleEditorDidMount = (
    editor: monaco.editor.IStandaloneCodeEditor,
    monaco: Monaco
  ) => {
    editorRef.current = editor;

    // Cursor position changes
    editor.onDidChangeCursorPosition((e) => {
      emitCursorMove({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    });

    // Content changes
    editor.onDidChangeModelContent(() => {
      const value = editor.getValue();
      const position = editor.getPosition();
      if (position) {
        emitCodeChange(value, {
          line: position.lineNumber,
          column: position.column,
        });
      }
    });
  };

  return (
    <div className="h-full relative">
      <Editor
        height="100%"
        language={language}
        value={code}
        theme={theme}
        onMount={handleEditorDidMount}
        options={{
          fontSize,
          fontFamily: "'Fira Code', 'Courier New', monospace",
          fontLigatures: true,
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          lineNumbers: 'on',
          renderWhitespace: 'selection',
          bracketPairColorization: { enabled: true },
          cursorStyle: 'line',
          cursorBlinking: 'smooth',
          smoothScrolling: true,
          mouseWheelZoom: true,
        }}
      />

      {/* User Cursors */}
      {cursors.map((cursor) => (
        <div
          key={cursor.userId}
          className="user-cursor"
          data-name={cursor.userName}
          style={{
            backgroundColor: cursor.color,
            top: `${cursor.cursor.line * 19}px`,
            left: `${cursor.cursor.column * 7.8}px`,
          }}
        />
      ))}
    </div>
  );
}