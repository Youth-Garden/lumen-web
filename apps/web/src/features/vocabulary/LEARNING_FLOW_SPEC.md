# Vocabulary Learning Flow Specification

> **Newer spec:** self-assessment, ratings, levels, scheduling and the review API are replaced by `docs/plans/lumen-complete/spec-memory.md`, the study screens and shortcuts by `study-ui.md`, and the chosen folder by EXP-01 in `spec-experience.md`, all in the same folder of the main Lumen repository. Where the two differ, the new documents win.

This document standardizes the smart vocabulary learning flow, based on a **Dynamic Learning Queue** combined with **Spaced Repetition**, for the Lumen platform.

---

## 1. Core Philosophy: Intake Scope vs. Continuous Review

### 1.1. What Folders & Topics Are: Intake Boundary / Scope for New Words

- **No isolated islands (Anti-Silos)**: The vocabulary system is not divided in the style of "words of a folder can only be learned and reviewed in that folder".
- **Role of Folders & Topics**:
  - They are the **intake scope for new words** over a given period (for example: the user aims to take in the TOEIC 600 set this month, or to study the Contracts topic this week).
  - They keep learners from being overwhelmed and give a clear path when starting on a large amount of new vocabulary.
- **Continuity of Spaced Repetition (Global Review)**:
  - Once a word has been taken into memory (`level >= 1`, or past the initial setup step), it becomes part of the user's global vocabulary.
  - The periodic review cycle (Spaced Repetition Review) and reflex practice run continuously across all learned words, with no barrier at folder boundaries.

### 1.2. Role of Flashcards vs. Interactive Exercises (Interactive Games / Quizzes)

The system clearly separates 2 forms of interaction by the learner's cognitive stage:

1. **Flashcard (detailed two-sided card) — First-Time Onboarding Gate Only**:
   - **Appears ONLY once**, when the learner meets a new word for the first time (`level === 0, learningStep === 0`).
   - **Purpose**:
     - Lets the learner explore the word: see the spelling, listen to the standard US/UK pronunciation, see the part of speech, the Vietnamese meaning, the English explanation, and bilingual example sentences in context.
     - **Choose a starting level (Self-Assessment Baseline)**:
       - **Mastered immediately (Key 1)**: The learner already knows this word well $\rightarrow$ Jumps to Level 5, with no need to repeat the basic steps.
       - **Temporary memory (Key 3)**: The learner vaguely knows the word $\rightarrow$ Goes to Level 2 for quick practice.
       - **Unknown (Enter)**: The learner has never known this word $\rightarrow$ Starts at Level 0 and enters the detailed practice cycle.

2. **Interactive exercises & Mini-games — The Whole Practice & Review Cycle (Interactive Practice)**:
   - **NEVER USE FLASHCARDS** for the following:
     - The next practice steps in the same study session.
     - The queue clearing stage.
     - **Practice of Frequently Missed Words**.
     - Periodic Spaced Repetition review sessions (Due Review).
   - **Form**: 100% multi-sensory interactive exercises that trigger **Active Recall**:
     - Multiple choice, choose the Vietnamese meaning (`CHOICE_MEANING`).
     - Multiple choice, choose the English word (`CHOICE_TERM`).
     - Type the spelling from the pronunciation and context (`TYPING`).
     - Context exercises / fill the word into a sentence.

---

# Vocabulary Learning Flow Specification

This document standardizes the smart vocabulary learning flow, based on a **Dynamic Learning Queue** combined with **Spaced Repetition**, for the Lumen platform.

---

## 1. The 3 Study Modes & the Smart Loop

The system clearly separates 3 study modes, each with its own cognitive purpose and interface:

| Criterion                    | 1. Học từ mới (`LEARN_NEW`)                                                      | 2. Luyện tập (`PRACTICE`)                                                                                                | 3. Thẻ ghi nhớ (`FLASHCARD`)                                                                                                                                                                                                |
| :--------------------------- | :------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **What it is**               | Takes in new words from the Pinned Folder, interleaved with review of old words. | **Active Recall** practice for learned words.                                                                            | Quick traditional flashcard review for learned words.                                                                                                                                                                       |
| **Two-sided flip flashcard** | **Yes** (only at the first meeting with a new word, to choose a starting level). | **NO FLASHCARDS AT ALL**.                                                                                                | **100% FLASHCARD** (no multiple-choice or typing questions).                                                                                                                                                                |
| **Interactive exercises**    | Yes (multiple choice and fill in the word, to reinforce after the flashcard).    | **100% exercises**: Choose the word (`CHOICE_TERM`), Choose the meaning (`CHOICE_MEANING`), Fill in the word (`TYPING`). | **No interactive exercises**.                                                                                                                                                                                               |
| **Bottom interface**         | 3 starting level buttons (1: Mastered, 3: Temp, Enter: Unknown).                 | Multiple-choice answers / typing keyboard + explanation Drawer.                                                          | **2 buttons that rate progress in the flower cycle**:<br>- **[ Ôn lại ]** (Red): Lowers flower progress, moves the card to the end of the queue.<br>- **[ Đã thuộc ]** (Green): Raises flower progress, completes the card. |
| **Word source**              | Pinned Folder (unlearned words `level === 0` first).                             | Words due for review (`Due Cards`) or Frequently Missed Words (`Missed Words`).                                          | Words due for review (`Due Cards`) or Frequently Missed Words (`Missed Words`).                                                                                                                                             |

---

## 2. Closed Learning Loop Rules (Learning Cycle State Machine)

Learning vocabulary is a continuous cycle between **New intake** and **Memory retention**:

```mermaid
graph LR
  A[Learn new words - Pinned Folder] -->|Take in & record progress| B{Any words due for review?}
  B -->|dueCount > 0| C[Priority: Practice Quizzes & Flashcards]
  C -->|Review finished| D[dueCount = 0]
  D -->|Practice button switches to Learn new words| A
  B -->|dueCount = 0| A
```

- **Smart button switching rule**:
  - While words still need practice (`dueCount > 0`): The **Luyện tập** button stands out and shows the number of words to review (for example: `Luyện tập • 12`).
  - When all words to review have been practiced (`dueCount === 0`): The Luyện tập button automatically changes its state/label to **"Học từ mới"** (or shows a "Đã hoàn thành ôn tập" badge and moves the CTA focus to taking in new words from the Pinned Folder).

---

## 3. Detailed Specification of Each Mode

### 3.1. Mode 1: Học từ mới (`LEARN_NEW`)

- Starts with a two-sided flip Flashcard for completely new words (`level === 0, learningStep === 0`):
  - Key `Space`: Flip the card.
  - Key `1`: Mark as **Mastered immediately** $\rightarrow$ Level 5.
  - Key `3`: Mark as **Temporary memory** $\rightarrow$ Level 2.
  - Key `Enter`: Mark as **Unknown** $\rightarrow$ Level 0.
- The following steps interleave interactive exercises (multiple choice, fill in the word) for the new words and some old words, to strengthen long-term memory.

### 3.2. Mode 2: Luyện tập (`PRACTICE`)

- **100% interactive exercises / mini-games**:
  - `CHOICE_TERM`: Given the Vietnamese meaning $\rightarrow$ Choose the correct English word from 4 answers.
  - `CHOICE_MEANING`: Given the English word $\rightarrow$ Choose the correct Vietnamese meaning.
  - `TYPING`: Given the pronunciation, context and part of speech $\rightarrow$ Type the exact English word.
- Correct answer $\rightarrow$ Raise the sprout's progress step $\rightarrow$ Go to the next question.
- Wrong answer $\rightarrow$ Open the correction drawer $\rightarrow$ Move the word to the end of the queue to test recall again in the same session.

### 3.3. Mode 3: Thẻ ghi nhớ (`FLASHCARD`)

- **Interface dedicated to quick review**:
  - Header: Session title + **Sunflower / Plant Mastery Ring** icon (shows the word's current sprout/flower progress).
  - Center: Two-sided Flashcard (Front: the word, US/UK pronunciation with audio, Space key hint; Back: Vietnamese explanation, English meaning, bilingual examples in context).
  - Bottom Action Bar (always clearly visible):
    - **Red button `[ Ôn lại ]`** (Key `1` / `Enter`): Pressed when the word is forgotten $\rightarrow$ Lowers the flower progress step, moves the card to the end of the queue for another review, sends the review API `isCorrect: false`.
    - **Green button `[ Đã thuộc ]`** (Key `2` / `3`): Pressed when the word is known $\rightarrow$ Raises the flower progress step, completes the card and removes it from the queue, sends the review API `isCorrect: true`.

---

## 4. Persistence & Completion

1. **Send the review result**: Sent through the API `POST /api/vocabulary/words/flashcards/review`, which updates Spaced Repetition mastery.
2. **Session summary**: Shows a summary of the number of words known and the number that need more practice, and updates the loop state on the Dashboard.
