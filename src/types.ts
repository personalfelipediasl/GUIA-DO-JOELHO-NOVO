export type ViewMode = 
  | 'welcome'
  | 'home'
  | 'card_detail'
  | 'exercise_detail'
  | 'assistant'
  | 'checklist';

export interface VideoContent {
  id: string;
  title: string;
  duration?: string;
  videoUrl?: string; // Standard video URL or embed
  thumbnailUrl?: string;
  summary: string;
  keyTakeaways: string[];
}

export interface Exercise {
  id: string;
  name: string;
  category: 'flexao' | 'dominantes_quadril' | 'extensao_joelho' | 'unilaterais' | 'estabilidade';
  categoryLabel: string;
  videoUrl?: string;
  description: string;
  commonErrors: string[];
  application: string;
  protectedProgression: string;
  isForbidden?: boolean;
  isSecret?: boolean;
  whenToAvoid?: string;
  whenToUse?: string;
  alternatives?: string[];
}

export interface CardItem {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  badge?: string;
  iconName: string;
  categoryTag?: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Mitos' | 'Exercícios' | 'Sintomas' | 'Treino';
}

export interface AssistantChoice {
  label: string;
  nextStepId?: string;
  response?: string;
  subQuestions?: AssistantQuestion;
}

export interface AssistantQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    nextQuestion?: AssistantQuestion;
    response?: string;
    badgeType?: 'success' | 'warning' | 'danger' | 'info';
  }[];
}

export interface ChecklistState {
  hasPain: boolean;
  hasSwelling: boolean;
  sleptWell: boolean;
  feelsInstability: boolean;
  executionControlled: boolean;
  worthIncreasingWeight: boolean;
  notes?: string;
  date?: string;
}

export interface WorkoutPlanExercise {
  exerciseId: string;
  displayName: string;
  sets: string;
  reps: string;
  rest: string;
}

export interface WorkoutRoutine {
  id: 'A' | 'B' | 'C';
  title: string;
  subtitle: string;
  exercises: WorkoutPlanExercise[];
}
