import { Difficulty, QuestionType } from '@prisma/client';

export type NormalizedImportQuestion = {
  title: string;
  moduleSlug: string;
  content: string;
  answer: string;
  analysis: string;
  tags: string[];
  difficulty: Difficulty;
  type: QuestionType;
  codeBlocks: Array<Record<string, unknown>>;
  followUps: string[];
  isHot: boolean;
  source?: string;
};

export type ImportNormalizeResult = {
  valid: NormalizedImportQuestion[];
  invalid: Array<{ index: number; reason: string }>;
};

type ImportRow = Record<string, unknown>;

const difficultyMap: Record<string, Difficulty> = {
  easy: Difficulty.EASY,
  medium: Difficulty.MEDIUM,
  hard: Difficulty.HARD,
  EASY: Difficulty.EASY,
  MEDIUM: Difficulty.MEDIUM,
  HARD: Difficulty.HARD
};

const typeMap: Record<string, QuestionType> = {
  concept: QuestionType.CONCEPT,
  coding: QuestionType.CODING,
  scenario: QuestionType.SCENARIO,
  choice: QuestionType.CHOICE,
  CONCEPT: QuestionType.CONCEPT,
  CODING: QuestionType.CODING,
  SCENARIO: QuestionType.SCENARIO,
  CHOICE: QuestionType.CHOICE
};

function requiredString(row: ImportRow, key: string): string {
  const value = row[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${key} is required`);
  }
  return value.trim();
}

function normalizeTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  }

  if (typeof value === 'string') {
    return value
      .split(/[,\uff0c]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function normalizeCodeBlocks(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object') : [];
}

function normalizeRow(row: ImportRow): NormalizedImportQuestion {
  const difficultyInput = String(row.difficulty ?? 'MEDIUM');
  const typeInput = String(row.type ?? 'CONCEPT');

  return {
    title: requiredString(row, 'title'),
    moduleSlug: requiredString(row, 'moduleSlug'),
    content: requiredString(row, 'content'),
    answer: requiredString(row, 'answer'),
    analysis: requiredString(row, 'analysis'),
    tags: normalizeTags(row.tags),
    difficulty: difficultyMap[difficultyInput] ?? Difficulty.MEDIUM,
    type: typeMap[typeInput] ?? QuestionType.CONCEPT,
    codeBlocks: normalizeCodeBlocks(row.codeBlocks),
    followUps: normalizeStringArray(row.followUps),
    isHot: Boolean(row.isHot),
    source: typeof row.source === 'string' ? row.source : undefined
  };
}

export function normalizeQuestionImport(input: unknown): ImportNormalizeResult {
  const rows = Array.isArray(input) ? input : [];

  return rows.reduce<ImportNormalizeResult>(
    (result, row, index) => {
      try {
        if (!row || typeof row !== 'object' || Array.isArray(row)) {
          throw new Error('row must be an object');
        }
        result.valid.push(normalizeRow(row as ImportRow));
      } catch (error) {
        result.invalid.push({ index, reason: error instanceof Error ? error.message : 'invalid row' });
      }
      return result;
    },
    { valid: [], invalid: [] }
  );
}
