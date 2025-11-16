import Colors from '@/constants/colors';
import { StudentExercise } from '@/types';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Calendar,
  Check,
  Edit,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTrainer } from '../../providers/TrainerProvider';

export default function StudentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { students, removeExerciseFromStudent, addExerciseToStudent, exercises, getExerciseById, updateStudentExercise } = useTrainer();
  const [isAddModalVisible, setIsAddModalVisible] = useState<boolean>(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [selectedExerciseForEdit, setSelectedExerciseForEdit] = useState<StudentExercise | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const [sets, setSets] = useState<string>('3');
  const [reps, setReps] = useState<string>('10');
  const [weight, setWeight] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const student = useMemo(() => students.find((s) => s.id === id), [students, id]);

  const availableExercises = useMemo(() => {
    if (!student) return [];
    const studentExerciseIds = student.exercises.map((e) => e.exerciseId);
    return exercises.filter((e) => !studentExerciseIds.includes(e.id));
  }, [exercises, student]);

  if (!student) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Aluno não encontrado</Text>
      </View>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Nunca treinou';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };

  const handleRemoveExercise = (exerciseId: string) => {
    Alert.alert(
      'Remover Exercício',
      'Deseja remover este exercício do treino?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => removeExerciseFromStudent(student.id, exerciseId),
        },
      ]
    );
  };

  const handleAddExercise = () => {
    if (!selectedExerciseId) {
      Alert.alert('Erro', 'Selecione um exercício');
      return;
    }

    const setsNum = parseInt(sets);
    const repsNum = parseInt(reps);
    const weightNum = weight ? parseFloat(weight) : undefined;

    if (isNaN(setsNum) || isNaN(repsNum) || setsNum <= 0 || repsNum <= 0) {
      Alert.alert('Erro', 'Digite valores válidos');
      return;
    }

    addExerciseToStudent(student.id, selectedExerciseId, setsNum, repsNum, weightNum, notes);
    setIsAddModalVisible(false);
    setSelectedExerciseId('');
    setSets('3');
    setReps('10');
    setWeight('');
    setNotes('');
  };

  const handleEditExercise = () => {
    if (!selectedExerciseForEdit) return;

    const setsNum = parseInt(sets);
    const repsNum = parseInt(reps);
    const weightNum = weight ? parseFloat(weight) : undefined;

    if (isNaN(setsNum) || isNaN(repsNum) || setsNum <= 0 || repsNum <= 0) {
      Alert.alert('Erro', 'Digite valores válidos');
      return;
    }

    updateStudentExercise(student.id, selectedExerciseForEdit.exerciseId, {
      sets: setsNum,
      reps: repsNum,
      weight: weightNum,
      notes,
    });

    setIsEditModalVisible(false);
    setSelectedExerciseForEdit(null);
    setSets('3');
    setReps('10');
    setWeight('');
    setNotes('');
  };

  const openEditModal = (studentExercise: StudentExercise) => {
    setSelectedExerciseForEdit(studentExercise);
    setSets(studentExercise.sets.toString());
    setReps(studentExercise.reps.toString());
    setWeight(studentExercise.weight?.toString() || '');
    setNotes(studentExercise.notes || '');
    setIsEditModalVisible(true);
  };

  return (
    <>
      <Stack.Screen options={{ title: student.name, headerRight: () => (
        <TouchableOpacity onPress={() => router.push(`/student/edit/${student.id}` as any)}>
          <Edit size={20} color={Colors.light.secondary} />
        </TouchableOpacity>
      ) }} />
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.profileSection}>
            <Image source={{ uri: student.avatarUrl }} style={styles.avatarLarge} />
            <Text style={styles.studentName}>{student.name}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{student.age}</Text>
                <Text style={styles.statLabel}>anos</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{student.exercises.length}</Text>
                <Text style={styles.statLabel}>exercícios</Text>
              </View>
            </View>
            <View style={styles.goalCard}>
              <TrendingUp size={20} color={Colors.light.primary} />
              <Text style={styles.goalText}>{student.goal}</Text>
            </View>
            <View style={styles.lastTrainingCard}>
              <Calendar size={16} color={Colors.light.textSecondary} />
              <Text style={styles.lastTrainingText}>
                Último treino: {formatDate(student.lastTraining)}
              </Text>
            </View>
          </View>

          <View style={styles.exercisesSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Treino</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setIsAddModalVisible(true)}
                activeOpacity={0.7}
              >
                <Plus size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {student.exercises.length === 0 ? (
              <View style={styles.emptyExercises}>
                <Text style={styles.emptyExercisesText}>
                  Nenhum exercício atribuído ainda
                </Text>
              </View>
            ) : (
              student.exercises.map((studentExercise) => {
                const exercise = getExerciseById(studentExercise.exerciseId);
                if (!exercise) return null;

                return (
                  <View key={studentExercise.exerciseId} style={styles.exerciseCard}>
                    <Image source={{ uri: exercise.imageUrl }} style={styles.exerciseImage} />
                    <View style={styles.exerciseDetails}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      <View style={styles.exerciseStats}>
                        <Text style={styles.exerciseStat}>
                          {studentExercise.sets} séries × {studentExercise.reps} reps
                        </Text>
                        {studentExercise.weight && (
                          <Text style={styles.exerciseStat}>• {studentExercise.weight} kg</Text>
                        )}
                      </View>
                      {studentExercise.notes && (
                        <Text style={styles.exerciseNotes}>{studentExercise.notes}</Text>
                      )}
                    </View>
                    <View style={styles.exerciseActions}>
                      <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => openEditModal(studentExercise)}
                        activeOpacity={0.7}
                      >
                        <Edit size={18} color={Colors.light.secondary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleRemoveExercise(studentExercise.exerciseId)}
                        activeOpacity={0.7}
                      >
                        <Trash2 size={18} color={Colors.light.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>

        <Modal
          visible={isAddModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setIsAddModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Adicionar Exercício</Text>
                <TouchableOpacity onPress={() => setIsAddModalVisible(false)}>
                  <X size={24} color={Colors.light.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                <Text style={styles.inputLabel}>Exercício</Text>
                <ScrollView style={styles.exercisesList} nestedScrollEnabled>
                  {availableExercises.map((exercise) => (
                    <TouchableOpacity
                      key={exercise.id}
                      style={[
                        styles.exerciseOption,
                        selectedExerciseId === exercise.id && styles.exerciseOptionSelected,
                      ]}
                      onPress={() => setSelectedExerciseId(exercise.id)}
                      activeOpacity={0.7}
                    >
                      <Image source={{ uri: exercise.imageUrl }} style={styles.exerciseOptionImage} />
                      <Text
                        style={[
                          styles.exerciseOptionText,
                          selectedExerciseId === exercise.id && styles.exerciseOptionTextSelected,
                        ]}
                      >
                        {exercise.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={styles.inputLabel}>Séries</Text>
                <TextInput
                  style={styles.input}
                  value={sets}
                  onChangeText={setSets}
                  keyboardType="number-pad"
                  placeholder="3"
                />

                <Text style={styles.inputLabel}>Repetições</Text>
                <TextInput
                  style={styles.input}
                  value={reps}
                  onChangeText={setReps}
                  keyboardType="number-pad"
                  placeholder="10"
                />

                <Text style={styles.inputLabel}>Carga (kg) - Opcional</Text>
                <TextInput
                  style={styles.input}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  placeholder="0"
                />

                <Text style={styles.inputLabel}>Observações - Opcional</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Ex: Aumentar carga na próxima semana"
                  multiline
                  numberOfLines={3}
                />
              </ScrollView>

              <TouchableOpacity style={styles.modalButton} onPress={handleAddExercise} activeOpacity={0.8}>
                <Check size={20} color="#FFFFFF" />
                <Text style={styles.modalButtonText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          visible={isEditModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setIsEditModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Editar Exercício</Text>
                <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                  <X size={24} color={Colors.light.text} />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalBody}>
                {selectedExerciseForEdit && (
                  <>
                    <Text style={styles.inputLabel}>Exercício</Text>
                    <Text style={styles.selectedExerciseName}>
                      {getExerciseById(selectedExerciseForEdit.exerciseId)?.name}
                    </Text>

                    <Text style={styles.inputLabel}>Séries</Text>
                    <TextInput
                      style={styles.input}
                      value={sets}
                      onChangeText={setSets}
                      keyboardType="number-pad"
                      placeholder="3"
                    />

                    <Text style={styles.inputLabel}>Repetições</Text>
                    <TextInput
                      style={styles.input}
                      value={reps}
                      onChangeText={setReps}
                      keyboardType="number-pad"
                      placeholder="10"
                    />

                    <Text style={styles.inputLabel}>Carga (kg) - Opcional</Text>
                    <TextInput
                      style={styles.input}
                      value={weight}
                      onChangeText={setWeight}
                      keyboardType="decimal-pad"
                      placeholder="0"
                    />

                    <Text style={styles.inputLabel}>Observações - Opcional</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={notes}
                      onChangeText={setNotes}
                      placeholder="Ex: Aumentar carga na próxima semana"
                      multiline
                      numberOfLines={3}
                    />
                  </>
                )}
              </ScrollView>

              <TouchableOpacity style={styles.modalButton} onPress={handleEditExercise} activeOpacity={0.8}>
                <Check size={20} color="#FFFFFF" />
                <Text style={styles.modalButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  errorText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: Colors.light.cardBackground,
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.light.border,
    marginBottom: 16,
  },
  studentName: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.light.text,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.light.primary,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.light.border,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  goalText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.light.text,
    marginLeft: 8,
  },
  lastTrainingCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastTrainingText: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginLeft: 6,
  },
  exercisesSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.light.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    marginLeft: 6,
  },
  emptyExercises: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyExercisesText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  exerciseCard: {
    flexDirection: 'row',
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  exerciseImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    backgroundColor: Colors.light.border,
  },
  exerciseDetails: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.light.text,
    marginBottom: 6,
  },
  exerciseStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exerciseStat: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  exerciseNotes: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    fontStyle: 'italic' as const,
    marginTop: 4,
  },
  exerciseActions: {
    justifyContent: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.light.cardBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.light.text,
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.light.text,
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  exercisesList: {
    maxHeight: 200,
  },
  exerciseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: Colors.light.background,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  exerciseOptionSelected: {
    borderColor: Colors.light.primary,
    backgroundColor: '#FFF5F2',
  },
  exerciseOptionImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.light.border,
    marginRight: 12,
  },
  exerciseOptionText: {
    fontSize: 16,
    color: Colors.light.text,
    fontWeight: '500' as const,
  },
  exerciseOptionTextSelected: {
    color: Colors.light.primary,
    fontWeight: '600' as const,
  },
  selectedExerciseName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.light.text,
    padding: 16,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.primary,
    margin: 20,
    paddingVertical: 16,
    borderRadius: 12,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
