import { Difficulty, QuestionType } from '@prisma/client';

export type CodeBlockDto = {
  title: string;
  language: string;
  code: string;
  output?: string;
};

export type UpsertQuestionDto = {
  title: string;
  content: string;
  answer: string;
  analysis: string;
  moduleId?: string;
  moduleSlug?: string;
  tags?: string[];
  difficulty?: Difficulty;
  type?: QuestionType;
  codeBlocks?: CodeBlockDto[];
  followUps?: string[];
  isHot?: boolean;
  source?: string;
};
