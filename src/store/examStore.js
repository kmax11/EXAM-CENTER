import { create } from 'zustand'
import { fetchTriviaQuestions } from '../utils/triviaApi'

export const useExamStore = create((set, get) => ({
  exams: [],
  currentExam: null,
  currentAttempt: null,
  results: [],
  loading: false,
  error: null,
  examConfigs: {},
  
  fetchExams: async () => {
    set({ loading: true, error: null })
    try {
      // TODO: Replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Mock data
      const mockExams = [
        {
          id: '1',
          title: 'Mathematics Final Exam',
          description: 'Comprehensive mathematics exam covering algebra, geometry, and calculus',
          duration: 120,
          startTime: new Date(Date.now() + 86400000).toISOString(),
          endTime: new Date(Date.now() + 172800000).toISOString(),
          totalQuestions: 50,
          totalPoints: 100,
          isRandomized: true,
          category: 'Mathematics',
          difficulty: 'medium',
          status: 'published',
        },
        {
          id: '2',
          title: 'Science Quiz',
          description: 'Basic science knowledge quiz',
          duration: 60,
          startTime: new Date(Date.now() - 86400000).toISOString(),
          endTime: new Date(Date.now() - 3600000).toISOString(),
          totalQuestions: 30,
          totalPoints: 60,
          isRandomized: false,
          category: 'Science',
          difficulty: 'easy',
          status: 'completed',
        },
      ]
      
      set({ exams: mockExams, loading: false })
    } catch (error) {
      set({ error: 'Failed to fetch exams', loading: false })
    }
  },
  
  fetchExamDetails: async (examId) => {
    set({ loading: true, error: null })
    try {
      // Get exam config from exams list
      const { exams } = get()
      const examConfig = exams.find(e => e.id === examId) || {
        totalQuestions: 10,
        category: 'General',
        difficulty: 'medium',
      }

      // Merge with any user-selected config
      const userConfig = get().examConfigs[examId] || {}
      const effectiveConfig = {
        ...examConfig,
        ...userConfig,
      }

      // Try to fetch questions from Open Trivia DB
      let questions = []
      try {
        questions = await fetchTriviaQuestions(
          effectiveConfig.totalQuestions || 10,
          effectiveConfig.category || 'General',
          effectiveConfig.difficulty || 'medium'
        )
      } catch (triviaError) {
        console.warn('Failed to fetch from Open Trivia DB, using fallback questions', triviaError)
        // Fallback to mock questions if API fails
        questions = [
          {
            id: 'q1',
            type: 'mcq',
            question: 'What is the capital of France?',
            options: ['London', 'Berlin', 'Paris', 'Madrid'],
            correctAnswer: 'Paris',
            points: 10,
          },
          {
            id: 'q2',
            type: 'mcq',
            question: 'Which planet is known as the Red Planet?',
            options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
            correctAnswer: 'Mars',
            points: 10,
          },
          {
            id: 'q3',
            type: 'mcq',
            question: 'What is 2 + 2?',
            options: ['3', '4', '5', '6'],
            correctAnswer: '4',
            points: 10,
          },
          {
            id: 'q4',
            type: 'mcq',
            question: 'Who wrote "Romeo and Juliet"?',
            options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'],
            correctAnswer: 'William Shakespeare',
            points: 10,
          },
          {
            id: 'q5',
            type: 'mcq',
            question: 'What is the largest ocean on Earth?',
            options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
            correctAnswer: 'Pacific Ocean',
            points: 10,
          },
        ].slice(0, examConfig.totalQuestions || 10)
      }

      const mockExam = {
        id: examId,
        title: effectiveConfig.title || 'General Knowledge Quiz',
        description: effectiveConfig.description || 'Test your knowledge',
        duration: effectiveConfig.duration || 60,
        startTime: effectiveConfig.startTime || new Date(Date.now() + 86400000).toISOString(),
        endTime: effectiveConfig.endTime || new Date(Date.now() + 172800000).toISOString(),
        totalQuestions: questions.length,
        totalPoints: questions.length * 10,
        isRandomized: effectiveConfig.isRandomized ?? true,
        status: effectiveConfig.status || 'published',
        questions,
      }
      
      set({ currentExam: mockExam, loading: false })
    } catch (error) {
      set({ error: 'Failed to fetch exam details', loading: false })
    }
  },
  
  startExam: async (examId) => {
    const { currentExam } = get()
    if (!currentExam) {
      await get().fetchExamDetails(examId)
    }
    
    const exam = get().currentExam
    if (!exam) return
    
    const attempt = {
      examId,
      answers: {},
      startTime: new Date(),
      timeRemaining: exam.duration * 60,
    }
    
    set({ currentAttempt: attempt })
  },
  
  saveAnswer: async (questionId, answer) => {
    const { currentAttempt } = get()
    if (!currentAttempt) return
    
    const newAnswers = {
      ...currentAttempt.answers,
      [questionId]: {
        questionId,
        answer,
        isAutoSaved: false,
      },
    }
    
    // TODO: Replace with actual API call for auto-save
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      
      set({
        currentAttempt: {
          ...currentAttempt,
          answers: {
            ...newAnswers,
            [questionId]: { ...newAnswers[questionId], isAutoSaved: true },
          },
        },
      })
    } catch (error) {
      set({
        currentAttempt: {
          ...currentAttempt,
          answers: newAnswers,
        },
      })
    }
  },
  
  submitExam: async () => {
    const { currentAttempt } = get()
    if (!currentAttempt) return
    
    // TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    set({
      currentAttempt: {
        ...currentAttempt,
        submittedAt: new Date(),
      },
    })
  },

  // Persisted results (localStorage)
  loadResults: () => {
    try {
      const raw = localStorage.getItem('examResults')
      const parsed = raw ? JSON.parse(raw) : []
      set({ results: parsed })
      return parsed
    } catch (e) {
      console.warn('Failed to load results', e)
      set({ results: [] })
      return []
    }
  },
  addResult: (result) => {
    try {
      const existing = get().results.length ? get().results : (JSON.parse(localStorage.getItem('examResults')) || [])
      const next = [result, ...existing]
      localStorage.setItem('examResults', JSON.stringify(next))
      set({ results: next })
    } catch (e) {
      console.warn('Failed to persist result', e)
    }
  },
  
  updateTimer: (seconds) => {
    const { currentAttempt } = get()
    if (currentAttempt) {
      set({
        currentAttempt: {
          ...currentAttempt,
          timeRemaining: seconds,
        },
      })
    }
  },

  setExamConfig: (examId, config) => {
    const existing = get().examConfigs
    set({ examConfigs: { ...existing, [examId]: { ...existing[examId], ...config } } })
  },
}))

