import { useState, useRef, useCallback, useEffect } from 'react';
import { useStudentViewCompilerSocket } from './useStudentViewCompilerSocket';
import { openDotnetSetup } from '../utils/openDotnetSetup';

export function useStudentViewCompiler({
  socket,
  currentUser,
  assignment,
  classroom,
  assignmentId,
  classroomId,
  studentActualId,
  safeUsername,
  submitted,
  isDesktopWeb,
  vmDetected,
  kioskRules,
  code,
  extraFiles = [],
  setBottomTab,
  onTestResults,
  onSingleTestResult,
  editorRef: externalEditorRef,
  monacoRef: externalMonacoRef
}) {
  const [output, setOutput] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [programStarted, setProgramStarted] = useState(false);
  const [diagnosticsCount, setDiagnosticsCount] = useState(0);

  const terminalEndRef = useRef(null);
  const terminalBodyRef = useRef(null);
  const internalEditorRef = useRef(null);
  const internalMonacoRef = useRef(null);
  const diagnosticsRef = useRef([]);
  const editorRef = externalEditorRef || internalEditorRef;
  const monacoRef = externalMonacoRef || internalMonacoRef;

  const { localSocket, secondarySocket, emitToSockets, getCompilerSocket } = useStudentViewCompilerSocket({
    socket,
    currentUser
  });

  const updateEditorMarkers = useCallback((diagnostics = []) => {
    const list = Array.isArray(diagnostics) ? diagnostics : [];
    diagnosticsRef.current = list;
    setDiagnosticsCount(list.length);
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;

    if (list.length === 0) {
      if (monaco?.editor && typeof monaco.editor.setModelMarkers === 'function') {
        monaco.editor.setModelMarkers(model, 'csharp-compiler', []);
      }
      return;
    }

    const markers = list.map((d) => {
      const lineCount = typeof model.getLineCount === 'function' ? model.getLineCount() : 1;
      const startLine = Math.max(1, Math.min(d.startLineNumber || 1, lineCount));
      const lineContent = typeof model.getLineContent === 'function' ? (model.getLineContent(startLine) || '') : '';
      const startCol = Math.max(1, Math.min(d.startColumn || 1, lineContent.length + 1));
      let endCol = d.endColumn;
      if (!endCol || endCol <= startCol) {
        const remaining = lineContent.substring(startCol - 1);
        const wordMatch = remaining.match(/^[a-zA-Z0-9_]+/);
        endCol = wordMatch && wordMatch[0].length > 0 ? startCol + wordMatch[0].length : Math.max(startCol + 1, lineContent.length + 1);
      }
      const endLine = Math.max(startLine, Math.min(d.endLineNumber || startLine, lineCount));

      return {
        severity: d.severity === 'warning' ? monaco.MarkerSeverity?.Warning : monaco.MarkerSeverity?.Error,
        message: d.message || '',
        startLineNumber: startLine,
        startColumn: startCol,
        endLineNumber: endLine,
        endColumn: endCol
      };
    });
    if (monaco?.editor && typeof monaco.editor.setModelMarkers === 'function') {
      monaco.editor.setModelMarkers(model, 'csharp-compiler', markers);
    }
  }, [editorRef, monacoRef]);

  // Compiler output streaming listeners
  useEffect(() => {
    const handleOutput = (dataChunk) => {
      setOutput((prev) => {
        const newOutput = prev + dataChunk;
        emitToSockets('student_terminal_update', {
          studentId: studentActualId,
          id: studentActualId,
          name: safeUsername,
          studentName: safeUsername,
          output: newOutput,
          classroomId: (classroom?.id != null ? String(classroom.id) : null) || (classroomId !== 'none' ? classroomId : null) || 'none',
          assignmentId: assignment?.id || assignmentId
        });
        return newOutput;
      });
      if (terminalEndRef.current) terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    };

    const handleStarted = () => setProgramStarted(true);
    const handleExit = () => {
      setIsRunning(false);
      setProgramStarted(false);
    };
    const handleDotnetMissing = () => {
      setIsRunning(false);
      setProgramStarted(false);
      openDotnetSetup();
    };

    const bind = (sock) => {
      if (!sock) return () => { };
      sock.on('terminal_output', handleOutput);
      sock.on('program_started', handleStarted);
      sock.on('process_exit', handleExit);
      sock.on('compiler_diagnostics', updateEditorMarkers);
      sock.on('dotnet_missing', handleDotnetMissing);
      if (onTestResults) sock.on('test_cases_results', onTestResults);
      if (onSingleTestResult) sock.on('test_case_result', onSingleTestResult);
      return () => {
        sock.off('terminal_output', handleOutput);
        sock.off('program_started', handleStarted);
        sock.off('process_exit', handleExit);
        sock.off('compiler_diagnostics', updateEditorMarkers);
        sock.off('dotnet_missing', handleDotnetMissing);
        if (onTestResults) sock.off('test_cases_results', onTestResults);
        if (onSingleTestResult) sock.off('test_case_result', onSingleTestResult);
      };
    };

    const unbindPrimary = bind(socket);
    const unbindLocal = bind(localSocket);
    return () => {
      unbindPrimary();
      unbindLocal();
    };
  }, [socket, localSocket, safeUsername, studentActualId, classroom, assignment, classroomId, assignmentId, emitToSockets, onTestResults, onSingleTestResult, updateEditorMarkers]);

  const handleRunCode = () => {
    if (submitted) return;
    if (typeof setBottomTab === 'function') {
      setBottomTab('terminal');
    }
    if (isDesktopWeb) {
      setOutput('[ACCESS DENIED] Running exams in a desktop web browser is prohibited in the Computer Laboratory.\nPlease launch The Verity using The Verity.exe desktop application.\n');
      return;
    }
    if (vmDetected && kioskRules?.blockVirtualMachine !== false) {
      setOutput('[ACCESS DENIED] Exam code execution is prohibited inside a Virtual Machine.\nPlease exit and run The Verity on a physical host computer.\n');
      return;
    }
    updateEditorMarkers([]);
    setIsRunning(true);
    setProgramStarted(false);
    setOutput('');

    setTimeout(() => {
      setIsRunning((current) => {
        if (current) {
          setOutput((prev) => prev + '\n[Error: Compiler server did not respond after 15 seconds.]\n');
          setProgramStarted(false);
          return false;
        }
        return current;
      });
    }, 15000);

    const targetSocket = getCompilerSocket();
    if (!targetSocket || !targetSocket.connected) {
      setOutput('Error: Local C# compiler engine on this PC (localhost:3001) is starting or offline. Please wait a moment and try again.\n');
      setIsRunning(false);
      return;
    }

    emitToSockets('student_terminal_update', {
      studentId: safeUsername,
      output: 'Compiling...\n',
      classroomId: classroom?.id,
      assignmentId: assignment?.id
    });

    const token = localStorage.getItem('verity_token') || localStorage.getItem('token');
    targetSocket.emit('compile_code', {
      code,
      extraFiles: (extraFiles || []).map((f) => ({ name: f.name + '.cs', code: f.code })),
      token,
      ...(targetSocket?._localCompilerSecret ? { localCompilerSecret: targetSocket._localCompilerSecret } : {}),
      user: currentUser
    });
  };

  const handleStopCode = () => {
    const targetSocket = getCompilerSocket();
    if (targetSocket) targetSocket.emit('stop_code');
    emitToSockets('student_terminal_update', {
      studentId: safeUsername,
      output: '[Process stopped by user]\n',
      classroomId: classroom?.id,
      assignmentId: assignment?.id
    });
    setIsRunning(false);
    setProgramStarted(false);
  };

  const handleTerminalInput = (e) => {
    if (submitted) return;
    if (e.key === 'Enter') {
      const targetSocket = getCompilerSocket();
      if (!targetSocket || !targetSocket.connected) return;
      targetSocket.emit('terminal_input', inputValue);
      const newOutput = output + inputValue + '\n';
      setOutput(newOutput);
      emitToSockets('student_terminal_update', {
        studentId: safeUsername,
        output: newOutput,
        classroomId: classroom?.id,
        assignmentId: assignment?.id
      });
      setInputValue('');
    }
  };

  const handleClearTerminal = () => {
    setOutput('');
    emitToSockets('student_terminal_update', {
      studentId: safeUsername,
      output: '',
      classroomId: classroom?.id,
      assignmentId: assignment?.id
    });
  };

  return {
    output,
    setOutput,
    inputValue,
    setInputValue,
    isRunning,
    programStarted,
    terminalEndRef,
    terminalBodyRef,
    editorRef,
    monacoRef,
    diagnosticsRef,
    diagnosticsCount,
    updateEditorMarkers,
    localSocket,
    secondarySocket,
    emitToSockets,
    getCompilerSocket,
    handleRunCode,
    handleStopCode,
    handleTerminalInput,
    handleClearTerminal
  };
}
