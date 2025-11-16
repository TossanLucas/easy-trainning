import Colors from '@/constants/colors';
import { useTrainer } from '@/providers/TrainerProvider';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Calendar, Plus, Search, TrendingUp, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function StudentsScreen() {
  const { students, isLoading } = useTrainer();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const query = searchQuery.toLowerCase();
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.goal.toLowerCase().includes(query)
    );
  }, [students, searchQuery]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Meus Alunos</Text>
            <Text style={styles.headerSubtitle}>{students.length} alunos ativos</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push('/student/new' as any)}
              activeOpacity={0.7}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Novo</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color={Colors.light.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar aluno..."
            placeholderTextColor={Colors.light.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredStudents.map((student) => (
          <TouchableOpacity
            key={student.id}
            style={styles.studentCard}
            activeOpacity={0.7}
            onPress={() => router.push(`/student/${student.id}` as any)}
          >
            <View style={styles.cardLeft}>
              <Image source={{ uri: student.avatarUrl }} style={styles.avatar} />
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{student.name}</Text>
                <View style={styles.goalContainer}>
                  <TrendingUp size={14} color={Colors.light.primary} />
                  <Text style={styles.goalText}>{student.goal}</Text>
                </View>
                <View style={styles.lastTrainingContainer}>
                  <Calendar size={12} color={Colors.light.textSecondary} />
                  <Text style={styles.lastTrainingText}>
                    {formatDate(student.lastTraining)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.cardRight}>
              <View style={styles.exerciseCountBadge}>
                <Text style={styles.exerciseCountText}>{student.exercises.length}</Text>
                <Text style={styles.exerciseLabel}>exercícios</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {filteredStudents.length === 0 && (
          <View style={styles.emptyState}>
            <Users size={64} color={Colors.light.border} />
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function formatDate(date?: string) {
  if (!date) return 'Sem registro';
  try {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return date;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  header: {
    backgroundColor: Colors.light.cardBackground,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700' as const,
    marginLeft: 8,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.light.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  studentCard: {
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.light.border,
  },
  studentInfo: {
    marginLeft: 12,
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.light.text,
    marginBottom: 4,
  },
  goalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  goalText: {
    fontSize: 14,
    color: Colors.light.primary,
    marginLeft: 4,
    fontWeight: '500' as const,
  },
  lastTrainingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastTrainingText: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginLeft: 4,
  },
  cardRight: {
    alignItems: 'center',
    marginLeft: 12,
  },
  exerciseCountBadge: {
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    minWidth: 70,
  },
  exerciseCountText: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.light.primary,
  },
  exerciseLabel: {
    fontSize: 11,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.light.textSecondary,
    marginTop: 16,
  },
});
