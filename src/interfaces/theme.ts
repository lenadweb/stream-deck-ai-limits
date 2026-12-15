export type ServiceTheme = 'claude' | 'codex' | 'coderabbit' | 'antigravity' | 'gemini-cli' | 'minimax' | 'ollama' | 'opencode' | 'openrouter' | 'codexbar';

export interface ThemeColors {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    label: string;
    barBg: string;
    barFill?: string;
}
