// Configure @monaco-editor/react to use locally bundled monaco-editor (offline ready).
// Only instantiate the base editor worker at runtime because Verity edits C# only (avoids spawning unused TS/CSS/HTML/JSON worker threads in RAM).
import * as monaco from 'monaco-editor';
import { loader } from '@monaco-editor/react';

import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';

self.MonacoEnvironment = {
  getWorker() {
    return new editorWorker();
  },
};

import { registerMonacoSnippets } from './registerMonacoSnippets.js';

loader.config({ monaco });

// Register C# snippets and keywords globally for all editor instances
registerMonacoSnippets(monaco);

export default monaco;
