import { EXERCISES } from '@/mocks/exercises';
import { Exercise, Student } from '@/types';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';

const STUDENTS_STORAGE_KEY = 'trainer_students';
const EXERCISES_STORAGE_KEY = 'trainer_exercises';

const initialStudents: Student[] = [];

export const [TrainerProvider, useTrainer] = createContextHook(() => {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [exercisesState, setExercisesState] = useState<Exercise[]>(EXERCISES);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadStudents();
    loadExercises();
  }, []);

  const loadStudents = async () => {
    try {
      const stored = await AsyncStorage.getItem(STUDENTS_STORAGE_KEY);
      if (stored) {
        setStudents(JSON.parse(stored));
      } else {
        await AsyncStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify([]));
      }
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveStudents = async (updatedStudents: Student[]) => {
    try {
      await AsyncStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(updatedStudents));
      setStudents(updatedStudents);
    } catch (error) {
      console.error('Error saving students:', error);
    }
  };

  const loadExercises = async () => {
    try {
      const stored = await AsyncStorage.getItem(EXERCISES_STORAGE_KEY);
      if (stored) {
        setExercisesState(JSON.parse(stored));
      } else {
        await AsyncStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(EXERCISES));
      }
    } catch (error) {
      console.error('Error loading exercises:', error);
    }
  };

  const saveExercises = async (updatedExercises: Exercise[]) => {
    try {
      await AsyncStorage.setItem(EXERCISES_STORAGE_KEY, JSON.stringify(updatedExercises));
      setExercisesState(updatedExercises);
    } catch (error) {
      console.error('Error saving exercises:', error);
    }
  };

  const addStudent = useCallback(
    (student: Omit<Student, 'id'>) => {
      const newStudent: Student = {
        ...student,
        id: Date.now().toString(),
      };
      const updated = [...students, newStudent];
      saveStudents(updated);
    },
    [students]
  );

  const updateStudent = useCallback(
    (id: string, updates: Partial<Student>) => {
      const updated = students.map((s) => (s.id === id ? { ...s, ...updates } : s));
      saveStudents(updated);
    },
    [students]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      const updated = students.filter((s) => s.id !== id);
      saveStudents(updated);
    },
    [students]
  );

  const addExerciseToStudent = useCallback(
    (studentId: string, exerciseId: string, sets: number, reps: number, weight?: number, notes?: string) => {
      const updated = students.map((s) => {
        if (s.id === studentId) {
          const exerciseExists = s.exercises.some((e) => e.exerciseId === exerciseId);
          if (!exerciseExists) {
            return {
              ...s,
              exercises: [...s.exercises, { exerciseId, sets, reps, weight, notes }],
            };
          }
        }
        return s;
      });
      saveStudents(updated);
    },
    [students]
  );

  const updateStudentExercise = useCallback(
    (studentId: string, exerciseId: string, updates: Partial<Omit<Student['exercises'][0], 'exerciseId'>>) => {
      const updated = students.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            exercises: s.exercises.map((e) =>
              e.exerciseId === exerciseId ? { ...e, ...updates } : e
            ),
          };
        }
        return s;
      });
      saveStudents(updated);
    },
    [students]
  );

  const removeExerciseFromStudent = useCallback(
    (studentId: string, exerciseId: string) => {
      const updated = students.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            exercises: s.exercises.filter((e) => e.exerciseId !== exerciseId),
          };
        }
        return s;
      });
      saveStudents(updated);
    },
    [students]
  );

  const addExercise = useCallback((exercise: Omit<Exercise, 'id'>) => {
    const newExercise: Exercise = { ...exercise, id: Date.now().toString() };
    const updated = [...exercisesState, newExercise];
    saveExercises(updated);
  }, [exercisesState]);

  const updateExercise = useCallback((id: string, updates: Partial<Exercise>) => {
    const updated = exercisesState.map((e) => (e.id === id ? { ...e, ...updates } : e));
    saveExercises(updated);
  }, [exercisesState]);

  const deleteExercise = useCallback((id: string) => {
    const updated = exercisesState.filter((e) => e.id !== id);
    saveExercises(updated);
  }, [exercisesState]);

  const getExerciseById = useCallback((id: string): Exercise | undefined => {
    return exercisesState.find((e) => e.id === id);
  }, [exercisesState]);

  return useMemo(() => ({
    students,
    exercises: exercisesState,
    isLoading,
    addStudent,
    updateStudent,
    deleteStudent,
    addExerciseToStudent,
    updateStudentExercise,
    removeExerciseFromStudent,
    addExercise,
    updateExercise,
    deleteExercise,
    getExerciseById,
  }), [
    students,
    exercisesState,
    isLoading,
    addStudent,
    updateStudent,
    deleteStudent,
    addExerciseToStudent,
    updateStudentExercise,
    removeExerciseFromStudent,
    addExercise,
    updateExercise,
    deleteExercise,
    getExerciseById,
  ]);
});
