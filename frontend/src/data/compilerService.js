import { io } from 'socket.io-client';
import { getCompilerSocketUrl, LOCAL_DEV_API_URL, isElectronApp } from './api';

let cachedCompilerSecretPromise = null;
export async function getLocalCompilerSecret() {
  if (typeof window === 'undefined' || typeof window.electronAPI?.getLocalCompilerSecret !== 'function') {
    return '';
  }
  if (!cachedCompilerSecretPromise) {
    cachedCompilerSecretPromise = Promise.resolve(window.electronAPI.getLocalCompilerSecret())
      .then((val) => (typeof val === 'string' ? val : ''))
      .catch(() => '');
  }
  return cachedCompilerSecretPromise;
}

export const DEFAULT_CSHARP =
  'using System;\n\nclass Program {\n    static void Main(string[] args) {\n        Console.WriteLine("Hello, World!");\n    }\n}';

export const MIN_TERMINAL_H = 38;
export const DEFAULT_TERMINAL_H = 240;
export const MIN_FONT = 10;
export const MAX_FONT = 24;

export function loadSavedCode() {
  try {
    const saved = localStorage.getItem('verity_compiler_code');
    if (saved) return saved;
  } catch (_) {}
  return DEFAULT_CSHARP;
}

export function persistCode(code) {
  try {
    localStorage.setItem('verity_compiler_code', code);
  } catch (_) {}
}

export function loadSavedExtraFiles() {
  try {
    const saved = localStorage.getItem('verity_compiler_extrafiles');
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return [];
}

export function persistExtraFiles(files) {
  try {
    localStorage.setItem('verity_compiler_extrafiles', JSON.stringify(files));
  } catch (_) {}
}

/**
 * Executes C# test cases over socket.io connection.
 */
export async function executeTestCasesSocket({ code, extraFiles, testCases, storedUser, token, onResults, onError }) {
  const strictLocal = typeof window !== 'undefined' && (isElectronApp() || Boolean(window.electronAPI));
  const targetUrl = strictLocal ? (LOCAL_DEV_API_URL || 'http://localhost:3001') : getCompilerSocketUrl();
  const localCompilerSecret = strictLocal ? await getLocalCompilerSecret() : '';

  const socket = io(targetUrl, {
    timeout: 5000,
    transports: ['websocket', 'polling'],
    auth: { token, ...(localCompilerSecret ? { localCompilerSecret } : {}) },
  });

  const cleanup = () => {
    try {
      socket.disconnect();
    } catch (_) {}
  };

  const timer = setTimeout(() => {
    cleanup();
    if (onError) onError(new Error('Test cases execution timed out.'));
  }, 25000);

  socket.on('connect', () => {
    socket.emit('run_test_cases', {
      language: 'csharp',
      code,
      extraFiles: extraFiles.map((f) => ({
        name: f.name.endsWith('.cs') ? f.name : `${f.name}.cs`,
        code: f.code,
      })),
      testCases,
      username: storedUser?.name || 'CompilerView',
      room: 'sandbox',
      token,
      ...(localCompilerSecret ? { localCompilerSecret } : {}),
      user: storedUser || { id: 1, name: 'CompilerView', role: 'Student' },
    });
  });

  socket.on('test_cases_results', (data) => {
    clearTimeout(timer);
    cleanup();
    if (onResults) onResults(data?.results || []);
  });

  socket.on('connect_error', () => {
    clearTimeout(timer);
    cleanup();
    if (onError) onError(new Error('Local compiler engine unreachable on this PC (localhost:3001)'));
  });

  socket.on('disconnect', () => {
    clearTimeout(timer);
    cleanup();
  });

  socket.on('error', (err) => {
    clearTimeout(timer);
    cleanup();
    if (onError) onError(err);
  });

  return cleanup;
}
