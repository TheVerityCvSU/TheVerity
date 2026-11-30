import { getIsLowSpec } from '../../data/lowSpecMode';

export const getPerformanceMonacoOverrides = (lowSpec = getIsLowSpec()) => ({
  smoothScrolling: !lowSpec,
  cursorSmoothCaretAnimation: lowSpec ? 'off' : 'on',
  hover: { delay: lowSpec ? 500 : 300 },
  occurrencesHighlight: lowSpec ? 'off' : 'singleFile',
  renderWhitespace: 'none',
});

export const getCompilerMonacoOptions = (fontSize = 14, lowSpec = getIsLowSpec()) => ({
  automaticLayout: true,
  fontSize,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on',
  renderLineHighlight: 'gutter',
  padding: { top: 12, bottom: 12 },
  ...getPerformanceMonacoOverrides(lowSpec),
  wordWrap: 'off',
  contextmenu: true,
  readOnly: false,
  domReadOnly: false,
  fontFamily: '"Consolas", "Courier New", monospace',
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
    showKeywords: true,
  },
});
