import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { EditorView } from '@codemirror/view';

export function CodeEditor({ value, onChange, theme, fontSize = 14, readOnly = false, minimal = false }) {
  const extensions = useMemo(
    () => [javascript(), EditorView.lineWrapping, EditorView.theme({ '&': { fontSize: `${fontSize}px` } })],
    [fontSize],
  );

  return (
    <CodeMirror
      className="cc-editor"
      value={value}
      onChange={onChange}
      theme={theme}
      height="100%"
      readOnly={readOnly}
      editable={!readOnly}
      extensions={extensions}
      basicSetup={{
        lineNumbers: !minimal,
        foldGutter: !minimal,
        highlightActiveLine: !readOnly,
        highlightActiveLineGutter: !readOnly,
        autocompletion: !readOnly,
        tabSize: 2,
      }}
    />
  );
}
