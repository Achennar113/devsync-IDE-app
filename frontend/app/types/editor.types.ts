export interface CursorPosition {
  line: number;
  column: number;
}

export interface UserCursor {
  userId: string;
  userName: string;
  cursor: CursorPosition;
  color: string;
}

export interface EditorState {
  code: string;
  language: string;
  theme: 'vs-dark' | 'vs-light';
  fontSize: number;
  cursors: UserCursor[];
}

export const SUPPORTED_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
] as const;