import Colors from '@/constants/colors';
import { useTrainer } from '@/providers/TrainerProvider';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Check, X, Trash2 } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EditStudentScreen() {
  const { students, updateStudent, deleteStudent } = useTrainer();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const student = useMemo(() => students.find((s) => s.id === id), [students, id]);

  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [age, setAge] = useState('');
  const [goal, setGoal] = useState('');

  useEffect(() => {
    if (student) {
      setName(student.name);
      setAvatarUrl(student.avatarUrl);
      setAge(String(student.age));
      setGoal(student.goal);
    }
  }, [student]);

  if (!student) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Aluno não encontrado</Text>
      </View>
    );
  }

  const handleSave = () => {
    const ageNum = parseInt(age);
    if (!name.trim()) {
      Alert.alert('Erro', 'Informe o nome do aluno');
      return;
    }
    if (isNaN(ageNum) || ageNum <= 0) {
      Alert.alert('Erro', 'Informe uma idade válida');
      return;
    }
    if (!goal.trim()) {
      Alert.alert('Erro', 'Informe o objetivo do aluno');
      return;
    }

    updateStudent(student.id, {
      name: name.trim(),
      avatarUrl: avatarUrl.trim(),
      age: ageNum,
      goal: goal.trim(),
    });

    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir aluno',
      'Tem certeza que deseja excluir este aluno? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            deleteStudent(student.id);
            router.replace('/students' as any);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ title: 'Editar Aluno' }} />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.inputLabel}>Nome</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ex: João Silva"
          placeholderTextColor={Colors.light.textSecondary}
        />

        <Text style={styles.inputLabel}>Avatar URL</Text>
        <TextInput
          style={styles.input}
          value={avatarUrl}
          onChangeText={setAvatarUrl}
          placeholder="https://..."
          placeholderTextColor={Colors.light.textSecondary}
        />

        <Text style={styles.inputLabel}>Idade</Text>
        <TextInput
          style={styles.input}
          value={age}
          onChangeText={setAge}
          keyboardType="number-pad"
          placeholder="Ex: 28"
          placeholderTextColor={Colors.light.textSecondary}
        />

        <Text style={styles.inputLabel}>Objetivo</Text>
        <TextInput
          style={styles.input}
          value={goal}
          onChangeText={setGoal}
          placeholder="Ex: Emagrecimento"
          placeholderTextColor={Colors.light.textSecondary}
        />

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()} activeOpacity={0.7}>
            <X size={20} color={Colors.light.text} />
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete} activeOpacity={0.7}>
            <Trash2 size={20} color="#FFFFFF" />
            <Text style={styles.deleteButtonText}>Excluir</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.7}>
            <Check size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Salvar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: Colors.light.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.light.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.light.cardBackground,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.light.text,
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 44,
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.light.border,
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: Colors.light.text,
    fontWeight: '700' as const,
    marginLeft: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 44,
    flex: 1,
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '700' as const,
    marginLeft: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E53935',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 44,
    flex: 1,
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: '700' as const,
    marginLeft: 8,
  },
});