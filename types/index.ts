export interface Exercise {
  id: string;
  name: string;
  category: 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'abs' | 'cardio';
  description: string;
  imageUrl: string;
}

export interface StudentExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  weight?: number;
  notes?: string;
}

export interface Student {
  id: string;
  name: string;
  avatarUrl?: string;
  age: number;
  goal: string;
  exercises: StudentExercise[];
  lastTraining?: string;
}
