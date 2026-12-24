# Vocabulary System Architecture & Study Flow

> **Newer spec:** ratings, levels, scheduling and the study APIs are replaced by `docs/plans/lumen-complete/spec-memory.md`, the study screens by `study-ui.md`, the chosen folder by EXP-01 in `spec-experience.md`, and topic storage and seeding by FEAT-09 and SEED-05 in `backlog.md`, all in the same folder of the main Lumen repository. Where the two differ, the new documents win.

This document standardizes the architecture of the Vocabulary ecosystem. It draws a clear line between **Folder & Topic (Intake Scope)** and **Global Review (Spaced Repetition)**, and sets the rules for the database structure, the component breakdown and the Study Flow.

---

## 1. Core Concepts

### 1.1. Folder (Vocabulary Folder) - Intake Scope Boundary

- **What it is**: The top-level grouping of vocabulary, used to **limit the intake scope for new words** over a given period (for example: the 600 core TOEIC words folder, a CEFR A1/B1 folder, or a personal folder created by the user).
- **No isolated islands (Anti-Silos)**:
  - A folder is not a "closed box"; it only helps learners mark out a learning target along their path.
  - Once the user has studied words in a folder and progress is recorded (`level >= 1`), those words join the account's global vocabulary.
  - Periodic review (Spaced Repetition) and practice of Frequently Missed Words run continuously over the whole vocabulary and are not isolated by folder.

### 1.2. Topic - Contextual Display & Filter Unit (View/Filter Only)

- **What it is**: A classification metadata attribute stored directly in the database (`vocab_words.topic`, `vocab_words.topicVi`, `vocab_words.topicImageUrl`).
- **Purpose**: **ONLY FOR VIEWING, FILTERING AND TAKING IN WORDS BY TOPIC (View / Filter / Thematic Intake)**:
  - Lets users browse vocabulary by thematic group for reference.
  - Shows the word list grouped by topic on the folder detail page ([FolderDetailPage]).
  - Shows a round topic illustration with a retention progress ring (Circular Progress Ring).
- **Strict boundary**:
  - A topic is **NOT** a folder.
  - Never show topics as separate folders in the "Đổi thư mục" (Switch Folder) interface.
  - All English topic names, Vietnamese names and illustration links come 100% from the Database/API; never hardcode a mapping file on the client.

### 1.3. Role of Flashcards vs. Interactive Exercises

- **Flashcard**: ONLY appears the first time a new word is met (`level === 0, learningStep === 0`), so the learner can get to know the word, listen to the US/UK pronunciation, read examples and **self-assess to choose a starting level** (1: Mastered immediately $\rightarrow$ Level 5; 3: Temporary memory $\rightarrow$ Level 2; Enter: Unknown $\rightarrow$ Level 0).
- **Interactive exercises (Mini-Games/Quizzes)**: All later study rounds, queue clearing, practice of frequently missed words and Spaced Repetition review use **100% interactive exercises** (choose the word, choose the meaning, type the spelling). NEVER use flashcards there.

---

## 2. Study Flow Rules

```mermaid
graph TD
  A[User opens the Vocabulary page] --> B[Folder currently taking in words - Active Pinned Folder]
  B --> C{Action}
  C -->|Click Start learning| D[Learn new words: first-time Flashcard -> Multiple-choice exercises]
  C -->|Click Practice missed words| E[Practice with 100% Interactive Quizzes, global]
  C -->|Click Switch folder| F[Open the list of real FOLDERS]
  C -->|Click View details| G[Open FolderDetailPage]
  G --> H[View the round topic grid - FolderTopicGrid]
  H -->|Click Topic| I[View the topic's word list - TopicWordsList]
  G -->|Click Start learning| D
```

### 2.1. Active Pinned Folder (the pinned folder currently taking in words)

- The user pins **1 focus folder** to concentrate on taking in words during the current period.
- **Action button row**:
  - **`[ Học từ mới ]`** (`StudySessionMode.LEARN_NEW`): Takes in new words from the Pinned Folder.
  - **`[ Luyện tập ]`** (`StudySessionMode.PRACTICE`):
    - When `dueCount > 0`: Opens interactive exercises (100% quizzes) for the due words.
    - When `dueCount === 0`: Automatically changes its label/state to "Học từ mới" to continue taking in words.
  - **`[ Thẻ ghi nhớ ]`** (`StudySessionMode.FLASHCARD`): Quick flashcard review with 2 buttons, [Ôn lại] / [Đã thuộc].

### 2.2. Frequently Missed Words (global)

- The "Từ hay sai" widget on the Dashboard gathers the recently studied words with the highest error rate across the **whole account**, not limited to the pinned folder.
- **2 parallel action buttons**:
  - **`[ Luyện tập ]`** (`StudySessionMode.PRACTICE`): Practice with 100% interactive exercises (multiple choice, fill in the word), no flashcards.
  - **`[ Thẻ ghi nhớ ]`** (`StudySessionMode.FLASHCARD`): Quick flashcard review with 2 buttons, [Ôn lại] (flower shrinks) and [Đã thuộc] (flower grows).

### 2.3. Switch Folder

- When "Đổi thư mục" is clicked, the interface **ONLY SHOWS TOP-LEVEL FOLDERS**:
  1. System folders (for example: the 600 TOEIC words folder, the CEFR folder).
  2. Personal folders created by the user.
- **Strictly forbidden**: Showing the list of 50 sub-topics (such as Trains, Eating Out, Shipping) in the switch folder modal.

### 2.4. Folder Detail & Topic Viewing

- On the folder detail page ([FolderDetailPage]):
  - Mode 1: A grid of round topics ([FolderTopicGrid]) with the illustration, Vietnamese/English name, learned words / total words, and a round SVG progress ring.
  - Mode 2: The word list ([TopicWordsList]), shown when a specific topic is clicked, to listen to the US/UK pronunciation and see meanings and example sentences.
  - A floating action bar fixed to the bottom ([StudyBottomActionBar]) starts an intake study session.

---

## 3. Data Structure & Backend Mapping

### 3.1. Database Schema

- `vocab_folders`: Represents a study folder (`id`, `name`, `description`, `authorId`, `category`).
- `vocab_words`: Holds the word information:
  - `topic`: English topic name (for example: `"Contracts"`, `"Salaries & Benefits"`, `"Banking"`...).
  - `topicVi`: Standard Vietnamese topic name with diacritics (for example: `"Hợp đồng & Pháp lý"`, `"Lương bổng & Đãi ngộ"`...).
  - `topicImageUrl`: Topic illustration link, stored on the Cloudinary CDN.
  - `phonetic`, `phoneticUs`, `phoneticUk`, `audioUrl`, `audioUsUrl`, `audioUkUrl`, `imageUrl`.
- `vocab_definitions`: Holds multilingual definitions (`definition.vi`, `definition.en`) and the part of speech (`partOfSpeech`).
- `vocab_examples`: Holds bilingual example sentences (`sentence.en`, `sentence.vi`).
- `vocab_flashcards`: Its foreign key points directly to the folder that contains the word.

### 3.2. Data Seeding Standard

- All TOEIC words are seeded directly through the backend script (`backend/src/seed-toeic.ts`), which stores all metadata (`topic`, `topicVi`, `topicImageUrl`) in Neon PostgreSQL.
- The frontend contains no static mapping file at all (the files `toeic-topics.ts`, `toeic-topics-vi.ts`, `toeic-topic-images.ts` have been deleted).

---

## 4. Frontend Component Architecture & AGENTS.md Rules

All component and hook files strictly follow these rules:

- **Line limit**: Every component/page file is **under 300 lines**.
- **No `any` type**: 100% type-safe TypeScript interfaces / types.
- **Explicit variable names**: No single-letter variables (`e`, `p`, `m`); always use explicit names (`event`, `player`, `index`, `example`).
- **Portal Stack**: Modals/Dialogs/Full-screen views (such as `StudyView`, `StudySettingsDialog`, `MasteryFlowerDialog`) mount through the Portal stack system (`usePortal`, `usePortalWithoutBackdrop`).
- **Design System Subtle Styling**:
  - Toolbar control buttons use `Button variant="subtle"` without a border.
  - The flashcard uses `bg-card/90 backdrop-blur-md shadow-sm` without a hard border.
  - The study space adds an ambient glow (`bg-primary/20 blur-[120px]`) consistent with the main Layout.

### 4.1. Vocabulary Module Folder Structure

```
src/features/vocabulary/
├── components/
│   ├── cards/                    # Card widgets on the Dashboard
│   ├── dialogs/                  # Folder creation and settings dialogs
│   ├── folder-detail/            # Components split out of the folder detail page
│   │   ├── folder-topic-grid.tsx # Grid of round topics & progress (<= 170 lines)
│   │   └── topic-words-list.tsx  # Word list of a topic (<= 160 lines)
│   ├── mastery/                  # Mastery level & daisy widgets
│   └── study/                    # Study session UI set
│       ├── study-view.tsx        # Full-screen view of the study session
│       ├── study-flashcard.tsx   # Detailed two-sided 3D flip flashcard
│       ├── study-settings-dialog.tsx
│       └── study-bottom-action-bar.tsx
├── hooks/
│   ├── use-study-session.ts      # Manages the dynamic study queue (< 300 lines)
│   ├── use-study-shortcuts.ts    # Manages keyboard shortcuts separately
│   ├── use-study-session.types.ts# Study session types
│   └── use-study-settings.ts
└── pages/
    ├── folder-list-page.tsx      # Folder catalog & study dashboard page
    └── folder-detail-page.tsx    # Folder detail page (< 180 lines)
```
