# Easy Trainning

Aplicação mobile (Expo/React Native) para gerenciar alunos e exercícios.

**Stacks utilizadas**
- React Native (Expo)
- Expo Router (rotas baseadas em arquivos)
- TypeScript
- `@react-native-async-storage/async-storage` (persistência offline)
- `lucide-react-native` (ícones)
- `expo-image` (imagens)
- `react-native-safe-area-context`
- `react-native-gesture-handler`, `react-native-screens`
- ESLint

**Requisitos**
- Node.js 18+
- npm
- iOS Simulator (Xcode) e/ou Android Emulator (Android Studio) opcionais

**Instalação**
- `npm install`

**Execução**
- `npm run start`
- Atalhos: `i` (iOS), `a` (Android)

**Scripts úteis**
- `npm run ios` — compila e roda no iOS
- `npm run android` — compila e roda no Android
- `npm run lint` — checa lint

**Persistência Offline**
- Alunos: salvos em `AsyncStorage` com chave `trainer_students` (lista inicia vazia).
- Exercícios: salvos em `AsyncStorage` com chave `trainer_exercises` (iniciam com mocks e podem ser editados/excluídos).

**Principais telas/rotas**
- `app/(tabs)/students.tsx` — lista de alunos
- `app/student/new.tsx` — cadastro de aluno
- `app/student/edit/[id].tsx` — edição/remoção de aluno
- `app/(tabs)/exercises.tsx` — lista de exercícios
- `app/exercise/new.tsx` — cadastro de exercício
- `app/exercise/edit/[id].tsx` — edição/remoção de exercício

**Estrutura**
- Navegação com `expo-router` (file-based routing) dentro do diretório `app/`.
