'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { cn } from '@/lib/utils';
import { SUPPORTED_LANGUAGES, type LanguageId, DEFAULT_CODE } from '@/lib/languages';
import { useYaarStore } from '@/lib/yaar/store';
import type { CodeContext } from '@/lib/yaar/types';

interface CodeEditorProps {
  language?: LanguageId;
  initialCode?: string;
  onCodeChange?: (code: string) => void;
  onSelectionChange?: (selection: string | null) => void;
  readOnly?: boolean;
  height?: string;
  theme?: 'vs-dark' | 'vs-light' | 'hc-black';
  className?: string;
}

export function CodeEditor({
  language = 'python',
  initialCode,
  onCodeChange,
  onSelectionChange,
  readOnly = false,
  height = '500px',
  theme = 'vs-dark',
  className,
}: CodeEditorProps) {
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const editorDisposablesRef = useRef<Array<{ dispose: () => void }>>([]);
  const [mounted, setMounted] = useState(false);
  const { setCodeContext } = useYaarStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleEditorDidMount = useCallback((editor: MonacoEditor.IStandaloneCodeEditor) => {
    editorRef.current = editor;

    // Monaco can focus itself during initialization. Blur only that initial
    // focus; do not intercept later focus events or the editor becomes unusable.
    const editorNode = editor.getDomNode();
    if (editorNode && editorNode.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }

    setCodeContext((prev) => ({
      ...(prev ?? {}),
      code: editor.getValue(),
      language,
      selectedText: undefined,
      cursorPosition: { line: 1, column: 1 },
    }));

    // Keep subscriptions so they can be disposed when the React component unmounts.
    editorDisposablesRef.current.push(
      editor.onDidChangeCursorSelection(() => {
        const selection = editor.getSelection();
        if (selection && !selection.isEmpty()) {
          const selectedText = editor.getModel()?.getValueInRange(selection) ?? '';
          onSelectionChange?.(selectedText);

          setCodeContext({
            code: editor.getValue(),
            language,
            selectedText,
            cursorPosition: {
              line: selection.positionLineNumber,
              column: selection.positionColumn,
            },
          });
        } else {
          onSelectionChange?.(null);
          setCodeContext({
            code: editor.getValue(),
            language,
            selectedText: undefined,
            cursorPosition: {
              line: selection?.positionLineNumber || 1,
              column: selection?.positionColumn || 1,
            },
          });
        }
      }),
      editor.onDidChangeModelContent(() => {
        const code = editor.getValue();
        onCodeChange?.(code);
        setCodeContext((prev) => ({
          ...(prev ?? { language, selectedText: undefined, cursorPosition: { line: 1, column: 1 } }),
          code,
        }));
      })
    );
  }, [language, onCodeChange, onSelectionChange, setCodeContext]);

  useEffect(() => {
    return () => {
      editorDisposablesRef.current.forEach((disposable) => disposable.dispose());
      editorDisposablesRef.current = [];
      editorRef.current = null;
      setCodeContext(null);
    };
  }, [setCodeContext]);

  if (!mounted) {
    return (
      <div
        className={cn('w-full rounded-lg border bg-muted', className)}
        style={{ height, minHeight: '200px' }}
        aria-label="Code editor loading"
      />
    );
  }

  return (
    <Editor
      height={height}
      language={language}
      theme={theme}
      value={initialCode}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        insertSpaces: true,
        wordWrap: 'on',
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: 'active' },
        renderLineHighlight: 'all',
        readOnly,
        contextmenu: !readOnly,
        quickSuggestions: !readOnly,
        suggestOnTriggerCharacters: !readOnly,
      }}
      onMount={handleEditorDidMount}
      className={cn('border-0', className)}
      defaultValue={initialCode}
    />
  );
}

// Language selector component
export function LanguageSelector({
  value,
  onChange,
  className,
}: {
  value: LanguageId;
  onChange: (lang: LanguageId) => void;
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as LanguageId)}
      className={cn(
        'px-3 py-1.5 text-sm bg-muted border rounded-lg focus-visible-ring',
        'dark:bg-gray-800',
        className
      )}
      aria-label="Select programming language"
    >
      {SUPPORTED_LANGUAGES.map((lang) => (
        <option key={lang.id} value={lang.id}>
          {lang.name}
        </option>
      ))}
    </select>
  );
}

// Toolbar for the editor
export function EditorToolbar({
  language,
  onLanguageChange,
  onRun,
  runLabel,
  submitLabel,
  showCustomInputPanel = true,
  onSubmit,
  onFormat,
  onClear,
  onLoadTemplate,
  running,
  submitting,
  customInput,
  onCustomInputChange,
  onToggleCustomInput,
  useCustomInput,
  className,
}: {
  language: LanguageId;
  onLanguageChange: (lang: LanguageId) => void;
  onRun: () => void;
  runLabel?: string;
  submitLabel?: string;
  showCustomInputPanel?: boolean;
  onSubmit?: () => void;
  onFormat: () => void;
  onClear: () => void;
  onLoadTemplate?: () => void;
  running?: boolean;
  submitting?: boolean;
  customInput?: string;
  onCustomInputChange?: (input: string) => void;
  onToggleCustomInput?: () => void;
  useCustomInput?: boolean;
  className?: string;
}) {
  const isBusy = running || submitting;

  return (
    <div className={cn('flex flex-col gap-2 p-2 border-b bg-muted/50', className)}>
      <div className="flex items-center gap-2">
        <LanguageSelector value={language} onChange={onLanguageChange} />
        <div className="flex-1" />
        <button
          onClick={onFormat}
          className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors focus-visible-ring"
          title="Format Code (Shift+Alt+F)"
          disabled={isBusy}
        >
          Format
        </button>
        {onLoadTemplate && (
          <button
            onClick={onLoadTemplate}
            className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors focus-visible-ring"
            title="Load Starter Template"
            disabled={isBusy}
          >
            Load Template
          </button>
        )}
        <button
          onClick={onClear}
          className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors focus-visible-ring"
          title="Clear Editor"
          disabled={isBusy}
        >
          Clear
        </button>
        <button
          onClick={onRun}
          disabled={isBusy}
          className={cn(
            'px-4 py-1.5 text-sm font-medium rounded-lg transition-colors focus-visible-ring',
            'bg-primary text-primary-foreground hover:bg-primary/90',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'flex items-center gap-2'
          )}
        >
          {running ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              {runLabel ? 'Checking...' : 'Running...'}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {runLabel || 'Run'}
            </>
          )}
        </button>
        {onSubmit && (
          <button
            onClick={onSubmit}
            disabled={isBusy}
            className={cn(
              'px-4 py-1.5 text-sm font-medium rounded-lg transition-colors focus-visible-ring',
              'bg-green-600 text-white hover:bg-green-700',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'flex items-center gap-2'
            )}
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                {submitLabel ? 'Checking...' : 'Submitting...'}
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                {submitLabel || 'Submit'}
              </>
            )}
          </button>
        )}
      </div>

      {/* Custom Input Panel */}
      {showCustomInputPanel && (
        <div className="flex items-center gap-2 p-1.5 bg-background/50 rounded-lg border border-border/50">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={useCustomInput}
              onChange={onToggleCustomInput}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/50"
              disabled={isBusy}
            />
            <span className="text-muted-foreground">Custom Input</span>
          </label>
          <div className="flex-1" />
          {useCustomInput && (
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <textarea
                value={customInput}
                onChange={(e) => onCustomInputChange?.(e.target.value)}
                placeholder="Enter custom stdin (e.g., 5\\n1 2 3 4 5)"
                className="flex-1 px-3 py-1.5 text-sm bg-background border rounded-lg focus-visible-ring font-mono resize-none min-h-[60px] max-h-[120px]"
                disabled={isBusy}
                aria-label="Custom stdin input"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Output panel
export function OutputPanel({
  output,
  error,
  className,
}: {
  output?: string;
  error?: string;
  className?: string;
}) {
  if (!output && !error) {
    return (
      <div className={cn('flex-1 flex items-center justify-center text-muted-foreground', className)}>
        <div className="text-center space-y-2">
          <svg className="w-12 h-12 mx-auto opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <p className="text-sm">Run code to see output here</p>
          <p className="text-xs">Output will appear here after execution</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex-1 min-h-[150px] p-4 font-mono text-sm overflow-auto', className)}>
      {output && (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <span>Output</span>
            <span className="w-px h-4 bg-border"></span>
            <span className="text-primary">●</span>
          </div>
          <pre className="whitespace-pre-wrap break-words text-green-600 dark:text-green-400">{output}</pre>
        </div>
      )}
      {error && (
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <span>Error</span>
            <span className="w-px h-4 bg-border"></span>
            <span className="text-red-500">●</span>
          </div>
          <pre className="whitespace-pre-wrap break-words text-red-600 dark:text-red-400">{error}</pre>
        </div>
      )}
    </div>
  );
}`;`