import { useRef, useEffect } from 'react';
import '../../utils/monaco/monacoConfig.js';
import Editor from '@monaco-editor/react';
import { registerMonacoSnippets } from '../../utils/monaco/registerMonacoSnippets';
import { getPerformanceMonacoOverrides } from '../../utils/monaco/compilerMonacoOptions';
import { useLowSpecMode } from '../../hooks/useLowSpecMode';
import { studentViewStyles as styles } from '../../utils/studentViewStyles';

const normalize = (text) => (text || '').replace(/\s+/g, '');

export default function StudentCodeEditor({
  isDark,
  activeCode,
  submitted,
  editorFontSize,
  editorRef,
  monacoRef,
  diagnosticsRef,
  updateEditorMarkers,
  handleSaveCode,
  activeFileId,
  setCode,
  codeRef,
  draftKey,
  studentId,
  safeUsername,
  assignmentId,
  setCodeHistory,
  persistHistory,
  emitToSockets,
  studentActualId,
  studentDisplayName,
  currentUser,
  classroom,
  classroomId,
  assignment,
  proctorLogsRef: _proctorLogsRef,
  proctorLogs: _proctorLogs,
  handleExtraFileCodeChange,
  copiedInternallyRef,
  addProctorLog,
  strictClipboardBlocking = true,
  isResizingTerminal,
  handleDividerMouseDown
}) {
  const { isLowSpec } = useLowSpecMode();
  const strictClipboardRef = useRef(strictClipboardBlocking);
  useEffect(() => {
    strictClipboardRef.current = strictClipboardBlocking;
  }, [strictClipboardBlocking]);

  const addProctorLogRef = useRef(addProctorLog);
  useEffect(() => {
    addProctorLogRef.current = addProctorLog;
  }, [addProctorLog]);

  const submittedRef = useRef(submitted);
  useEffect(() => {
    submittedRef.current = submitted;
  }, [submitted]);

  const handleSaveCodeRef = useRef(handleSaveCode);
  useEffect(() => {
    handleSaveCodeRef.current = handleSaveCode;
  }, [handleSaveCode]);

  const typingTimeoutRef = useRef(null);
  const lastTypingEmitRef = useRef(0);
  const pendingTypingPayloadRef = useRef(null);
  const lastLoggedPasteRef = useRef(0);

  useEffect(() => {
    if (submitted && typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
      pendingTypingPayloadRef.current = null;
    }
  }, [submitted]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
        if (pendingTypingPayloadRef.current && emitToSockets && !submitted) {
          emitToSockets('student_typing', pendingTypingPayloadRef.current);
        }
        pendingTypingPayloadRef.current = null;
      }
    };
  }, [emitToSockets, submitted]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    registerMonacoSnippets(monaco);

    if (editor) {
      editor.updateOptions({
        readOnly: submitted,
        domReadOnly: submitted
      });
    }

    if (monaco) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        if (!submittedRef.current && typeof handleSaveCodeRef.current === 'function') {
          handleSaveCodeRef.current();
        }
      });
    }

    const captureInternalCopy = () => {
      const selection = editor.getSelection();
      if (!selection || selection.isEmpty()) return;
      const model = editor.getModel();
      if (!model) return;
      const selectedText = model.getValueInRange(selection);
      const key = normalize(selectedText);
      if (key && copiedInternallyRef.current) {
        copiedInternallyRef.current.add(key);
      }
    };

    const editorDom = editor.getDomNode();
    if (editorDom) {
      editorDom.addEventListener('copy', captureInternalCopy, true);
      editorDom.addEventListener('cut', captureInternalCopy, true);

      const handleEditorDomPaste = (e) => {
        if (submittedRef.current) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          return false;
        }
        const pastedText = e.clipboardData?.getData('text/plain') || e.clipboardData?.getData('text') || '';
        const key = normalize(pastedText);
        if (!key) return;

        if (copiedInternallyRef.current && copiedInternallyRef.current.has(key)) return;

        if (strictClipboardRef.current === false) {
          lastLoggedPasteRef.current = Date.now();
          if (typeof addProctorLogRef.current === 'function') {
            addProctorLogRef.current('External Paste Detected (Clipboard Blocking Off)', '#f59e0b');
          }
          return;
        }

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        lastLoggedPasteRef.current = Date.now();
        if (typeof addProctorLogRef.current === 'function') {
          addProctorLogRef.current('Strict Clipboard: External Paste Blocked', '#ef4444');
        }
        if (window.electronAPI?.clearClipboard) {
          window.electronAPI.clearClipboard().catch(() => { });
        }
        return false;
      };
      editorDom.addEventListener('paste', handleEditorDomPaste, true);

      const handleEditorDrop = (e) => {
        const droppedText = e.dataTransfer?.getData('text/plain') || e.dataTransfer?.getData('text') || '';
        const key = normalize(droppedText);
        if (key && copiedInternallyRef.current && !copiedInternallyRef.current.has(key)) {
          if (strictClipboardRef.current === false) {
            if (typeof addProctorLogRef.current === 'function') {
              addProctorLogRef.current('External Drop Detected (Clipboard Blocking Off)', '#f59e0b');
            }
            return;
          }
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          if (typeof addProctorLogRef.current === 'function') {
            addProctorLogRef.current('Strict Clipboard: External Drop Blocked', '#ef4444');
          }
          return false;
        }
      };
      editorDom.addEventListener('drop', handleEditorDrop, true);
      editorDom.addEventListener('dragover', (e) => {
        if (submittedRef.current) e.preventDefault();
      }, true);
    }

    editor.onDidPaste((e) => {
      if (submittedRef.current) {
        editor.trigger('keyboard', 'undo', null);
        return;
      }
      const model = editor.getModel();
      if (!model) return;
      const pastedText = model.getValueInRange(e.range);
      const key = normalize(pastedText);
      if (!key || (copiedInternallyRef.current && copiedInternallyRef.current.has(key))) return;

      if (strictClipboardRef.current === false) {
        if (Date.now() - lastLoggedPasteRef.current > 250) {
          lastLoggedPasteRef.current = Date.now();
          if (typeof addProctorLogRef.current === 'function') {
            addProctorLogRef.current('External Paste Detected (Clipboard Blocking Off)', '#f59e0b');
          }
        }
        return;
      }

      editor.trigger('keyboard', 'undo', null);
      if (Date.now() - lastLoggedPasteRef.current > 250) {
        lastLoggedPasteRef.current = Date.now();
        if (typeof addProctorLogRef.current === 'function') {
          addProctorLogRef.current('Strict Clipboard: External Paste Blocked', '#ef4444');
        }
      }
      if (window.electronAPI?.clearClipboard) {
        window.electronAPI.clearClipboard().catch(() => { });
      }
    });
  };

  const handleCodeChange = (newCode) => {
    if (submitted) {
      if (editorRef.current && editorRef.current.getValue() !== activeCode) {
        editorRef.current.setValue(activeCode);
      }
      return;
    }

    if (activeFileId === 'main') {
      if (diagnosticsRef?.current?.length > 0 && updateEditorMarkers) {
        updateEditorMarkers([]);
      }
      setCode(newCode);
      codeRef.current = newCode;
      try {
        localStorage.setItem(draftKey, newCode);
        if (studentId !== safeUsername) {
          localStorage.setItem(`verity_code_${assignmentId}_${safeUsername}`, newCode);
        }
      } catch { }

      const newEntry = { time: Date.now(), code: newCode };
      if (typeof setCodeHistory === 'function') {
        setCodeHistory((prev) => {
          const nextHist = [...(prev || []), newEntry];
          if (typeof persistHistory === 'function') persistHistory(nextHist, newCode);
          return nextHist;
        });
      }

      if (emitToSockets) {
        const typingPayload = {
          studentId: studentActualId,
          id: studentActualId,
          name: studentDisplayName,
          studentName: studentDisplayName,
          email: currentUser?.email || '',
          code: newCode,
          classroomId: (classroom?.id != null ? String(classroom.id) : null) || (classroomId !== 'none' ? classroomId : null) || 'none',
          assignmentId: assignment?.id || assignmentId
        };
        const now = Date.now();
        const elapsed = now - lastTypingEmitRef.current;
        const throttleMs = 350;
        if (elapsed >= throttleMs) {
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
          }
          pendingTypingPayloadRef.current = null;
          lastTypingEmitRef.current = now;
          emitToSockets('student_typing', typingPayload);
        } else {
          pendingTypingPayloadRef.current = typingPayload;
          if (!typingTimeoutRef.current) {
            typingTimeoutRef.current = setTimeout(() => {
              typingTimeoutRef.current = null;
              const pending = pendingTypingPayloadRef.current;
              pendingTypingPayloadRef.current = null;
              if (pending && emitToSockets) {
                lastTypingEmitRef.current = Date.now();
                emitToSockets('student_typing', pending);
              }
            }, throttleMs - elapsed);
          }
        }
      }
    } else if (handleExtraFileCodeChange) {
      handleExtraFileCodeChange(activeFileId, newCode);
    }
  };

  return (
    <>
      <div style={{ flex: 1, minHeight: 0, pointerEvents: isResizingTerminal ? 'none' : 'auto' }}>
        <Editor
          height="100%"
          language="csharp"
          theme={isDark ? 'vs-dark' : 'light'}
          value={activeCode}
          onChange={handleCodeChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: editorFontSize,
            minimap: { enabled: false },
            ...getPerformanceMonacoOverrides(isLowSpec),
            readOnly: submitted,
            domReadOnly: submitted,
            readOnlyMessage: { value: 'Work submitted — editing is disabled.' },
            contextmenu: !submitted,
            snippetSuggestions: 'top',
            tabCompletion: 'on',
            quickSuggestions: { other: true, comments: false, strings: false },
            suggestOnTriggerCharacters: true,
            acceptSuggestionOnEnter: 'on',
            wordBasedSuggestions: 'currentDocument',
            suggest: {
              snippetsPreventQuickSuggestions: false,
              localityBonus: true,
              showSnippets: true,
              showWords: true,
              showKeywords: true
            },
            dragAndDrop: false,
            dropIntoEditor: { enabled: false }
          }}
        />
      </div>

      {isResizingTerminal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            cursor: 'row-resize',
            userSelect: 'none'
          }}
        />
      )}

      <div
        style={{
          ...styles.resizeHandle,
          height: '10px',
          position: 'relative',
          zIndex: 15,
          cursor: 'row-resize',
          touchAction: 'none',
          backgroundColor: isResizingTerminal ? '#10b981' : (isDark ? '#262626' : '#e5e7eb'),
          borderTop: isResizingTerminal ? '1px solid #10b981' : (isDark ? '1px solid #3c3c3c' : '1px solid #d1d5db'),
          borderBottom: isResizingTerminal ? '1px solid #10b981' : (isDark ? '1px solid #262626' : '1px solid #e5e7eb'),
          boxShadow: isResizingTerminal ? '0 0 10px rgba(16, 185, 129, 0.45)' : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          userSelect: 'none',
          transition: 'background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease'
        }}
        onMouseDown={handleDividerMouseDown}
        onTouchStart={handleDividerMouseDown}
        title="Drag up or down to resize terminal"
      >
        <div style={{
          ...styles.resizeHandleGrip,
          width: '48px',
          height: '4px',
          borderRadius: '4px',
          backgroundColor: isResizingTerminal ? '#ffffff' : (isDark ? '#555555' : '#9ca3af')
        }} />
      </div>
    </>
  );
}
