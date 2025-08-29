# 🎮 Word Guessing Game (React + Spring Boot)

A single‑page **word guessing** game (mix of *Hangman* and *Wordle*) with a **React** frontend and a **Spring Boot** REST backend.

Players choose a category, guess letters or the whole word, can take a hint (with penalty), and get a **score** that’s saved to a **leaderboard**.

---

## ✅ Key Features
- SPA with React Router.
- Responsive UI with Bootstrap (no `alert()`; toasts/modals instead).
- Guess **letters** or the **full word**, with a timer and attempts counter.
- **Hint** support (adds a score penalty).
- **Leaderboard** persisted on the server.
- **Admin** screen for managing words & categories (add / edit / delete).
- Strict validation: categories & words are a–z only, case‑insensitive.
- Robust error handling and friendly messages in the UI.

---

## 🧱 Project Structure (as in this repo)
```
project-root/                        # Spring Boot backend at repo root
├─ src/
│  └─ main/
│     ├─ java/hac/backendex3/
│     │  ├─ controllers/            # CategoriesController, WordsController, ScoresController
│     │  ├─ services/               # CategoryService, WordService, ScoreService
│     │  ├─ repositories/           # WordEntry, ScoreEntry, *Repository classes
│     │  ├─ tools/                  # WordInit (creates words.ser)
│     │  ├─ util/                   # FileIO helpers
│     │  └─ web/                    # BackendEx3Application (Spring Boot main)
│     └─ resources/
│        └─ application.properties
│
├─ frontend/                         # React app
│  ├─ public/
│  └─ src/
│     ├─ pages/                     # Home, Game, Leaderboard, Admin, About, NotFound
│     ├─ components/
│     │  ├─ game/header             # GameHeader.js
│     │  ├─ game/input              # GuessPanel.js, Keyboard.js, GameResult.js
│     │  └─ layout                  # AppNavbar.js, ToastCenter.js
│     ├─ hooks/                     # useGameEngine.js, useCategories.js, useQuery.js
│     ├─ services/                  # api.js
│     ├─ App.js, index.js, index.css, reportWebVitals.js, setupTests.js
│     └─ ...
│
├─ pom.xml
└─ README.md                         
```
> **Runtime files**: `words.ser` and `scores.ser` are created at runtime (kept out of VCS).

---

## 🚀 Getting Started

### Backend (Spring Boot)
```bash
mvn spring-boot:run
# default: http://localhost:8080/api
```

### Frontend (React)
```bash
cd frontend
npm install
npm start
# default: http://localhost:3000/
```

> Make sure the backend is up before starting a new game; the Home screen checks availability and shows a friendly message if the server is down.

---

## 🔑 Initialization (words.ser)
A small Java utility **WordInit** seeds the words file:
```bash
# from project root, after building
mvn -q -DskipTests package
java -cp target/classes hac.backendex3.tools.WordInit
```
It writes **`words.ser`** with at least 10 entries so the game can start.

---

## 🧮 Scoring (exact method used by the game)
We compute a score based on **time**, **attempts**, and **hints**:

Let
- `T` = elapsed time in seconds until the round ends
- `A` = number of wrong letter guesses (or unsuccessful full-word guesses)
- `H` = number of hints used (0 or more)

Constants (tweakable in the frontend game logic – see `useGameEngine.js`):
- `BASE = 1000`
- `ATTEMPT_PENALTY = 25` per wrong attempt
- `HINT_PENALTY = 150` per hint
- `TIME_WEIGHT = 2`

**Formula:**
```
raw = BASE - (A * ATTEMPT_PENALTY) - (H * HINT_PENALTY) + max(0, TIME_WEIGHT * max(0, 300 - T))
score = max(0, Math.round(raw))
```
- Faster finishes (smaller `T`) receive a higher bonus (capped at 300s).
- More attempts or hints reduce the score.
- The score is never negative.

The final score is submitted to the backend and inserted into the **leaderboard**.

---

## 🌐 API (summary)
The backend exposes REST endpoints used by the UI (names may vary slightly by controller):

- **Categories**
  - `GET /api/categories` → list available categories (case‑insensitive)

- **Words**
  - `GET /api/words/random?category=...` → random word in category
  - `GET /api/words?category=...` → list words in category (admin)
  - `POST /api/words` → add a word `{ category, word, hint }`
  - `PUT /api/words` → update a word / hint
  - `DELETE /api/words?category=...&word=...` → delete a single word
  - `DELETE /api/words/by-category?category=...` → delete all words in a category

- **Scores / Leaderboard**
  - `GET /api/scores` → top scores
  - `POST /api/scores` → submit score (e.g., `{ nickname, score, time, attempts, hints }`)

All responses are JSON with clear HTTP status codes and error bodies. Validation enforces a–z only for categories and words, and the system is case‑insensitive.

---

## ⚠️ Errors & Edge Cases
- **Server unavailable** → game cannot start; the UI shows a friendly toast.
- **Missing/empty words file** → cannot start; user is notified.
- **Empty category at draw time** → user is sent back to Home with a message.
- **Save score failure** → the round ends normally; user is told the score couldn’t be saved.

---

## 👤 About
Course exercise: React frontend + Spring REST backend.

**Authors:**
- Omer Shimoni - 318201597 - Omershi@edu.jmc.ac.il
- Yair Krothamer - 319010195 - Yairkr@edu.jmc.ac.il
