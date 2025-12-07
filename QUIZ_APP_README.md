# Simple Online Quiz App

A clean and simple React quiz application with Open Trivia DB API integration, timer functionality, and React Context for state management.

## Features

✅ **Login Page** - Username-based authentication with React Context  
✅ **Dashboard** - Shows upcoming exams and previous results  
✅ **Quiz Screen** - One question at a time with Next/Submit buttons  
✅ **Open Trivia DB Integration** - Fetches real questions from public API  
✅ **Fallback Mock Data** - Uses local mock data if API fails  
✅ **Countdown Timer** - Auto-submits quiz when time runs out  
✅ **Results Screen** - Shows score, correct answers, and restart option  
✅ **React Context** - Shared state for username, quiz results, and selected exam  
✅ **Responsive Design** - Clean UI with Tailwind CSS and smooth transitions  
✅ **Organized Structure** - Components, hooks, context, and data folders

## Project Structure

```
src/
├── context/           # React Context for global state
│   └── AppContext.jsx # Username, quiz results, selected exam
├── hooks/             # Custom React hooks
│   ├── useQuiz.js     # Quiz logic and question management
│   └── useTimer.js    # Countdown timer with auto-submit
├── pages/             # Page components
│   ├── Login.jsx      # Login page
│   ├── Dashboard.jsx # Dashboard with exams and results
│   ├── Quiz.jsx      # Quiz taking interface
│   └── Results.jsx   # Results display
├── data/              # Mock data
│   └── mockData.js   # Upcoming exams and previous results
├── utils/             # Utility functions
│   └── quizApi.js    # Open Trivia DB API integration
├── App.jsx            # Main app with routing
└── main.jsx           # Entry point
```

## Getting Started

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## How It Works

### 1. Login

- Enter a username (minimum 2 characters)
- Username is stored in React Context and localStorage
- Redirects to dashboard after login

### 2. Dashboard

- **Upcoming Exams**: List of available quizzes with details
- **Previous Results**: History of completed quizzes with scores
- Click "Start Quiz" to begin a quiz

### 3. Quiz Screen

- Fetches questions from Open Trivia DB API
- Falls back to mock data if API fails
- Shows one question at a time
- Multiple-choice options (shuffled)
- Countdown timer in header
- Progress bar showing completion
- Next button to move to next question
- Submit button on last question
- Auto-submits when timer reaches zero

### 4. Results Screen

- Displays final score percentage
- Shows correct/incorrect answer count
- Time taken to complete
- Performance message based on score
- Options to take another quiz or return to dashboard

## API Integration

### Open Trivia DB API

The app uses the [Open Trivia DB API](https://opentdb.com/api.php) to fetch real quiz questions.

**Features:**

- Fetches multiple-choice questions
- Supports category filtering
- Supports difficulty levels (easy, medium, hard)
- Automatically decodes HTML entities
- Falls back to mock data on error

**Example API Call:**

```javascript
// Fetches 10 medium difficulty questions
const questions = await api.fetchQuestions(10, "General", "medium");
```

### Fallback Mock Data

If the API fails or returns no results, the app uses local mock questions from `src/data/mockData.js`.

## State Management

### React Context (`AppContext`)

Manages global state:

- `username` - Current logged-in user
- `selectedExam` - Currently selected exam/quiz
- `quizResults` - Array of completed quiz results
- `login()` - Login function
- `logout()` - Logout function
- `addQuizResult()` - Add a new quiz result

### Custom Hooks

**`useQuiz`** - Manages quiz state:

- Fetches questions from API
- Tracks current question index
- Tracks selected answers
- Calculates final score
- Handles quiz submission

**`useTimer`** - Manages countdown timer:

- Counts down from initial seconds
- Formats time as MM:SS
- Calls onComplete callback when time runs out
- Provides start/pause/reset controls

## Key Components

### Login.jsx

- Simple username input form
- Validation (minimum 2 characters)
- Stores username in Context

### Dashboard.jsx

- Displays upcoming exams (mock data)
- Shows previous results (mock data)
- Allows starting a new quiz

### Quiz.jsx

- Loads questions from API or mock data
- Displays one question at a time
- Shuffles answer options
- Timer with auto-submit
- Progress tracking
- Answer selection
- Navigation between questions

### Results.jsx

- Score display with color coding
- Statistics (correct/incorrect/total)
- Performance message
- Restart option

## Styling

- **Tailwind CSS** for all styling
- Gradient backgrounds
- Smooth transitions and hover effects
- Responsive design (mobile-friendly)
- Color-coded score indicators
- Clean card-based layout

## Mock Data

### Upcoming Exams

Located in `src/data/mockData.js`:

- General Knowledge Quiz (10 questions, 10 min)
- Science & Nature Quiz (15 questions, 15 min)
- History Quiz (12 questions, 12 min)

### Previous Results

Sample completed quiz results with:

- Exam title
- Score percentage
- Correct answers count
- Completion date/time
- Duration taken

## Important Logic Explained

### Question Shuffling

```javascript
// Shuffles options for each question
const allOptions = [correct_answer, ...incorrect_answers];
const shuffled = [...allOptions].sort(() => Math.random() - 0.5);
```

### Score Calculation

```javascript
// Calculates percentage score
let correctCount = 0;
questions.forEach((question, index) => {
  if (answers[index] === question.correct_answer) {
    correctCount++;
  }
});
const score = Math.round((correctCount / questions.length) * 100);
```

### Timer Auto-Submit

```javascript
// Timer hook calls onComplete when time reaches 0
const { timeRemaining } = useTimer(600, handleAutoSubmit);

function handleAutoSubmit() {
  const result = submitQuiz();
  addQuizResult(result);
  navigate("/results");
}
```

## Environment Variables

No environment variables required. The app works out of the box with default settings.

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Requires JavaScript enabled
- Responsive design works on mobile devices

## Future Enhancements

- [ ] Add question categories selection
- [ ] Implement difficulty level selection
- [ ] Add quiz history persistence
- [ ] Add review answers feature
- [ ] Add quiz statistics and analytics
- [ ] Add user profiles
- [ ] Add quiz sharing functionality

## License

MIT
