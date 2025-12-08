import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { quizQuestions as defaultQuestions } from '../data/quizQuestions'
import logoSvg from '../assets/logo.svg'
import { useExamStore } from '../store/examStore'

function Quiz() {
  const navigate = useNavigate()
  const { currentExam } = useExamStore()
  const { addResult } = useExamStore()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [score, setScore] = useState(null)
  const [showResults, setShowResults] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [questions, setQuestions] = useState([])
  const QUIZ_DURATION_SECONDS = 300 // 5 minutes default
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION_SECONDS)
  const [autoSubmitted, setAutoSubmitted] = useState(false)

  useEffect(() => {
    // Prefer questions from store (API-fetched) if present
    if (currentExam && Array.isArray(currentExam.questions) && currentExam.questions.length > 0) {
      // Use as-is or randomized per config
      const base = [...currentExam.questions]
      const randomized = base.sort(() => Math.random() - 0.5)
      setQuestions(randomized)
    } else {
      // Fallback to local data and randomize order
      const shuffled = [...defaultQuestions].sort(() => Math.random() - 0.5)
      setQuestions(shuffled)
    }
  }, [currentExam])

  const hasQuestions = Array.isArray(questions) && questions.length > 0
  const currentQuestion = hasQuestions ? questions[currentQuestionIndex] : null
  const isLastQuestion = hasQuestions ? (currentQuestionIndex === questions.length - 1) : false
  const selectedAnswer = selectedAnswers[currentQuestionIndex]
  const canProceed = selectedAnswer !== undefined
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const isTimeWarning = timeLeft <= 60

  useEffect(() => {
    if (showResults) return
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          setAutoSubmitted(true)
          handleSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [showResults])

  // Handle answer selection
  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIndex]: answerIndex,
    })
  }

  // Handle Next button
  const handleNext = () => {
    if (isLastQuestion || !canProceed) return
    
    setIsTransitioning(true)
    setTimeout(() => {
      setCurrentQuestionIndex(prev => prev + 1)
      setIsTransitioning(false)
    }, 300)
  }

  // Handle Submit button
  const handleSubmit = () => {
    // Calculate score
    let correctCount = 0
    questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correctCount++
      }
    })
    
    const finalScore = Math.round((correctCount / (questions.length || 1)) * 100)
    setScore({
      correct: correctCount,
      total: questions.length || 0,
      percentage: finalScore,
    })
    setShowResults(true)

    // Persist result to history
    const resultRecord = {
      id: `${Date.now()}`,
      examTitle: 'General Knowledge Quiz',
      score: finalScore,
      totalQuestions: questions.length || 0,
      correctAnswers: correctCount,
      completedAt: new Date().toISOString(),
      duration: Math.max(0, Math.round((QUIZ_DURATION_SECONDS - timeLeft) / 60)),
    }
    addResult(resultRecord)
  }

  // Handle Restart
  const handleRestart = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setScore(null)
    setShowResults(false)
    setIsTransitioning(false)
  }

  // Loading / empty state
  if (!showResults && !hasQuestions) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
          <p className="text-gray-600">Preparing your quiz…</p>
        </div>
      </div>
    )
  }

  // Results Screen
  if (showResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full transform transition-all">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src={logoSvg} alt="Exam Center" className="w-10 h-10" />
              <span className="text-sm text-gray-500">{autoSubmitted ? 'Auto-submitted when time expired' : 'Submitted manually'}</span>
            </div>
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
            <p className="text-gray-600 text-lg">Here are your results</p>
          </div>

          {/* Score Display */}
          <div className={`rounded-3xl p-8 mb-6 text-center ${
            score.percentage >= 80 
              ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-4 border-green-300'
              : score.percentage >= 60
              ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-4 border-yellow-300'
              : 'bg-gradient-to-br from-red-50 to-rose-50 border-4 border-red-300'
          }`}>
            <div className={`text-6xl font-extrabold mb-2 ${
              score.percentage >= 80 
                ? 'text-green-600'
                : score.percentage >= 60
                ? 'text-yellow-600'
                : 'text-red-600'
            }`}>
              {score.percentage}%
            </div>
            <p className="text-xl text-gray-700 font-semibold">
              You got {score.correct} out of {score.total} questions correct
            </p>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-blue-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{score.correct}</div>
              <div className="text-sm text-gray-600">Correct</div>
            </div>
            <div className="bg-red-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{score.total - score.correct}</div>
              <div className="text-sm text-gray-600">Incorrect</div>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{score.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
          </div>

          {/* Performance Message */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6 text-center">
            {score.percentage >= 80 ? (
              <p className="text-green-600 font-bold text-lg">🏆 Excellent work! You're a quiz master!</p>
            ) : score.percentage >= 60 ? (
              <p className="text-yellow-600 font-bold text-lg">👍 Good job! Keep practicing to improve!</p>
            ) : (
              <p className="text-red-600 font-bold text-lg">💪 Don't give up! Practice makes perfect!</p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleRestart}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105"
            >
              Restart Quiz
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 bg-gray-200 text-gray-800 py-4 rounded-xl font-bold text-lg hover:bg-gray-300 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Quiz Screen
  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Sidebar - Progress */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Quiz Progress</h2>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${questions.length ? (((currentQuestionIndex + 1) / questions.length) * 100) : 0}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600">
            Question {currentQuestionIndex + 1} of {questions.length || 0}
          </p>
        </div>

        {/* Question Navigation */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Questions</h3>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, index) => {
              const isAnswered = selectedAnswers[index] !== undefined
              const isCurrent = index === currentQuestionIndex
              return (
                <div
                  key={q.id}
                  className={`w-10 h-10 rounded border text-sm font-medium flex items-center justify-center ${
                    isCurrent
                      ? 'bg-blue-600 text-white border-blue-600'
                      : isAnswered
                      ? 'bg-green-500 text-white border-green-500'
                      : 'bg-white text-gray-700 border-gray-300'
                  }`}
                  aria-label={`Question ${index + 1}${isCurrent ? ' (current)' : ''}`}
                >
                  {index + 1}
                </div>
              )
            })}
          </div>
          <p className="text-xs text-gray-500 mt-2">Linear navigation enabled: use Previous/Next.</p>
        </div>

        {/* Stats */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Overview</h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Total:</span>
              <span className="font-medium">{questions.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Answered:</span>
              <span className="font-medium text-green-600">{Object.keys(selectedAnswers).length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Remaining:</span>
              <span className="font-medium text-red-600">{(questions.length || 0) - Object.keys(selectedAnswers).length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Center - Question Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          <div className={`transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            {/* Question Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-lg font-semibold text-gray-700">Q: {currentQuestionIndex + 1}</span>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium"
              >
                Exit Quiz
              </button>
            </div>

            {/* Question Text - Large */}
            <div className="mb-8">
              <p className="text-3xl font-normal text-gray-900 leading-relaxed mb-8">
                {currentQuestion?.question}
              </p>

              {/* Answer Options */}
              <div className="space-y-4">
                {currentQuestion?.options.map((option, index) => {
                  const isSelected = selectedAnswer === index
                  const optionLabels = ['A', 'B', 'C', 'D']
                  
                  return (
                    <button
                      key={index}
                      onClick={() => handleAnswerSelect(index)}
                      className={`w-full text-left p-6 rounded-2xl border-2 transition-all transform hover:scale-[1.02] ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 shadow-lg'
                          : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-10 h-10 rounded-full border-2 mr-4 flex items-center justify-center font-bold ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-gray-300 text-gray-700'
                        }`}>
                          {optionLabels[index]}
                        </div>
                        <span className="text-xl text-gray-800">{option}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t">
              <button
                onClick={() => {
                  if (currentQuestionIndex > 0) {
                    setIsTransitioning(true)
                    setTimeout(() => {
                      setCurrentQuestionIndex(prev => prev - 1)
                      setIsTransitioning(false)
                    }, 300)
                  }
                }}
                disabled={currentQuestionIndex === 0}
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {!isLastQuestion ? (
                <button
                  onClick={handleNext}
                  disabled={!canProceed}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next Question
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!canProceed}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Quiz
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Timer (Optional) */}
      <div className="w-80 bg-gray-50 border-l border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <img src={logoSvg} alt="Exam Center" className="w-10 h-10" />
          <div>
            <div className="text-sm font-bold text-gray-900">Exam Center</div>
            <div className="text-xs text-gray-600">Stay focused, you got this!</div>
          </div>
        </div>
        <div className={`rounded-lg p-6 mb-6 border ${isTimeWarning ? 'bg-rose-50 border-rose-200' : 'bg-white border-gray-200'}`}>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Time Remaining</h3>
          <div className={`text-3xl font-mono font-bold ${isTimeWarning ? 'text-rose-600' : 'text-gray-900'}`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          {isTimeWarning && (
            <p className="text-xs mt-2 text-rose-600">Time is almost up. Your quiz will auto-submit.</p>
          )}
        </div>
        {/* Quiz Info section removed per request */}

        <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Tips</h3>
          <ul className="text-xs text-blue-800 space-y-2">
            <li>• Read each question carefully</li>
            <li>• You can navigate between questions</li>
            <li>• Review your answers before submitting</li>
            <li>• Good luck!</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Quiz

