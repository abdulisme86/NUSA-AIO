export const VALIDATION_LIMITS = {
  ID_MAX_LENGTH: 128,
  ID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  TITLE_MIN_LENGTH: 1,
  TITLE_MAX_LENGTH: 140,
  CONTENT_MIN_LENGTH: 1,
  CONTENT_MAX_LENGTH: 2000,
  DISPLAY_NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 254,
  PHOTO_URL_MAX_LENGTH: 500,
} as const;

export type RecordCategory = 'note' | 'rule-fix' | 'audit' | 'config';
export type RecordStatus = 'active' | 'archived';

export const RECORD_CATEGORIES: { value: RecordCategory; label: string }[] = [
  { value: 'rule-fix', label: 'Rule Fix' },
  { value: 'audit', label: 'Security Audit' },
  { value: 'config', label: 'Database Config' },
  { value: 'note', label: 'General Note' },
];

export interface WorkspaceRecordInput {
  title: string;
  category: RecordCategory;
  content: string;
}

export function validateWorkspaceRecordInput(input: WorkspaceRecordInput): string | null {
  const title = input.title.trim();
  const content = input.content.trim();

  if (title.length < VALIDATION_LIMITS.TITLE_MIN_LENGTH) {
    return 'Title is required.';
  }
  if (title.length > VALIDATION_LIMITS.TITLE_MAX_LENGTH) {
    return `Title must be ${VALIDATION_LIMITS.TITLE_MAX_LENGTH} characters or fewer.`;
  }
  if (content.length < VALIDATION_LIMITS.CONTENT_MIN_LENGTH) {
    return 'Content is required.';
  }
  if (content.length > VALIDATION_LIMITS.CONTENT_MAX_LENGTH) {
    return `Content must be ${VALIDATION_LIMITS.CONTENT_MAX_LENGTH} characters or fewer.`;
  }
  if (!RECORD_CATEGORIES.some((c) => c.value === input.category)) {
    return 'Invalid category selection.';
  }
  return null;
}

export function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, VALIDATION_LIMITS.ID_MAX_LENGTH);
}
