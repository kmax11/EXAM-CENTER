import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExamStore } from '../../store/examStore'

function ExamTaking() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const { currentExam, currentAttempt, fetchExamDetails, startExam, saveAnswer, submitExam, updateTimer } = useExamStore()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [tabSwitchCount, setTabSwitchCount] = useState(0)
  const [warningShown, setWarningShown] = useState(false)
  const [markedQuestions, setMarkedQuestions] = useState(new Set())
  const timerIntervalRef = useRef(null)

  useEffect(() => {
    if (!currentExam) {
      fetchExamDetails(examId)
    }
    if (!currentAttempt) {
      startExam(examId)
    }
  }, [examId, currentExam, currentAttempt, fetchExamDetails, startExam])

  // Timer effect
  useEffect(() => {
    if (!currentAttempt) return

    timerIntervalRef.current = setInterval(() => {
      const newTime = currentAttempt.timeRemaining - 1
      if (newTime <= 0) {
        clearInterval(timerIntervalRef.current)
        handleAutoSubmit()
      } else {
        updateTimer(newTime)
      }
    }, 1000)

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
      }
    }
  }, [currentAttempt, updateTimer])

  // Tab switch detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount(prev => prev + 1)
        if (!warningShown) {
          alert('Warning: You have switched tabs. Multiple tab switches may result in exam disqualification.')
          setWarningShown(true)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [warningShown])

  // Prevent navigation
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = 'Are you sure you want to leave? Your progress may be lost.'
      return e.returnValue
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  // Prevent right-click and copy/paste
  useEffect(() => {
    const handleContextMenu = (e) => e.preventDefault()
    const handleCopy = (e) => e.preventDefault()
    const handlePaste = (e) => e.preventDefault()
    const handleCut = (e) => e.preventDefault()

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('copy', handleCopy)
    document.addEventListener('paste', handlePaste)
    document.addEventListener('cut', handleCut)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('copy', handleCopy)
      document.removeEventListener('paste', handlePaste)
      document.removeEventListener('cut', handleCut)
    }
  }, [])

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return {
      hours: hours.toString().padStart(2, '0'),
      minutes: minutes.toString().padStart(2, '0'),
      seconds: secs.toString().padStart(2, '0')
    }
  }

  const handleAnswerChange = async (questionId, answer) => {
    await saveAnswer(questionId, answer)
  }

  const handleNext = () => {
    if (currentQuestionIndex < (currentExam?.questions?.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleJumpToQuestion = (index) => {
    setCurrentQuestionIndex(index)
  }

  const toggleMarkQuestion = (index) => {
    setMarkedQuestions(prev => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  const handleClearResponse = () => {
    if (currentQuestion) {
      handleAnswerChange(currentQuestion.id, null)
    }
  }

  const handleAutoSubmit = async () => {
    if (window.confirm('Time is up! Your exam will be submitted automatically.')) {
      await submitExam()
      navigate(`/exam/${examId}/results`)
    }
  }

  const handleSubmit = async () => {
    setShowSubmitModal(true)
  }

  const confirmSubmit = async () => {
    await submitExam()
    navigate(`/exam/${examId}/results`)
  }

  if (!currentExam || !currentAttempt) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-600">Loading exam...</p>
        </div>
      </div>
    )
  }

  const questions = currentExam.questions || []
  const currentQuestion = questions[currentQuestionIndex]
  const currentAnswer = currentAttempt.answers[currentQuestion?.id]
  const timeRemaining = currentAttempt.timeRemaining
  const time = formatTime(timeRemaining)
  const isTimeLow = timeRemaining < 300

  // Calculate stats
  const visited = new Set()
  const answered = new Set()
  questions.forEach((q, idx) => {
    visited.add(idx)
    if (currentAttempt.answers[q.id]?.answer) {
      answered.add(idx)
    }
  })

  const notVisited = questions.length - visited.size
  const notAnswered = questions.length - answered.size
  const markedCount = markedQuestions.size

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Sidebar - Question Navigation */}
      <div className="w-64 bg-gray-50 border-r border-gray-200 overflow-y-auto">
        <div className="p-4">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700">
              {currentExam.title} &gt; {currentExam.description || 'Exam'}
            </h3>
          </div>
          
          {/* Question Grid */}
          <div className="grid grid-cols-5 gap-2 mb-4">
            {questions.map((q, index) => {
              const hasAnswer = currentAttempt.answers[q.id]?.answer
              const isCurrent = index === currentQuestionIndex
              const isMarked = markedQuestions.has(index)
              
              let bgColor = 'bg-white border-gray-300 text-gray-700'
              if (isCurrent) {
                bgColor = 'bg-blue-600 text-white border-blue-600'
              } else if (hasAnswer && isMarked) {
                bgColor = 'bg-green-500 text-white border-purple-500 border-2'
              } else if (hasAnswer) {
                bgColor = 'bg-green-500 text-white border-green-500'
              } else if (isMarked) {
                bgColor = 'bg-white border-purple-500 border-2 text-gray-700'
              }

              return (
                <button
                  key={q.id}
                  onClick={() => handleJumpToQuestion(index)}
                  className={`w-10 h-10 rounded border text-sm font-medium ${bgColor} hover:shadow-md transition-all`}
                >
                  {index + 1}
                </button>
              )
            })}
          </div>

          {/* Section Headers (if needed) */}
          <div className="space-y-2 text-xs text-gray-600">
            <div className="flex items-center justify-between">
              <span className="font-medium">Section A</span>
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-white border"></span>
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Center - Question Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          {/* Question Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <span className="text-lg font-semibold text-gray-700">Q: {currentQuestionIndex + 1}</span>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Report this question? This will notify the administrator.')) {
                  alert('Question reported. Thank you for your feedback!')
                }
              }}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Report
            </button>
          </div>

          {/* Question Text - LARGER SIZE */}
          <div className="mb-6">
            <p className="text-2xl font-normal text-gray-900 leading-relaxed mb-6">
              {currentQuestion.question}
            </p>
            
            {currentQuestion.imageUrl && (
              <img src={currentQuestion.imageUrl} alt="Question" className="max-w-full mb-6 rounded" />
            )}

            {/* Answer Options */}
            {currentQuestion.type === 'mcq' && (
              <div className="space-y-4">
                {currentQuestion.options?.map((option, idx) => {
                  const optionLabels = ['a)', 'b)', 'c)', 'd)']
                  const isSelected = currentAnswer?.answer === option
                  return (
                    <label
                      key={idx}
                      className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={option}
                        checked={isSelected}
                        onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                        className="mt-1 mr-3"
                      />
                      <span className="text-lg text-gray-800">{optionLabels[idx]} {option}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {currentQuestion.type === 'truefalse' && (
              <div className="space-y-4">
                {currentQuestion.options?.map((option, idx) => {
                  const isSelected = currentAnswer?.answer === option
                  return (
                    <label
                      key={idx}
                      className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-300 hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        value={option}
                        checked={isSelected}
                        onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                        className="mr-3"
                      />
                      <span className="text-lg text-gray-800">{option}</span>
                    </label>
                  )
                })}
              </div>
            )}

            {currentQuestion.type === 'shortanswer' && (
              <textarea
                value={currentAnswer?.answer || ''}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                className="w-full h-40 p-4 border-2 border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Type your answer here..."
              />
            )}

            {currentQuestion.type === 'fileupload' && (
              <div>
                <input
                  type="file"
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.files[0] || null)}
                  className="w-full p-4 border-2 border-gray-300 rounded-lg text-lg"
                />
                {currentAnswer?.answer && (
                  <p className="mt-2 text-sm text-green-600">
                    File selected: {currentAnswer.answer.name}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t">
            <div className="flex items-center gap-4">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={markedQuestions.has(currentQuestionIndex)}
                  onChange={() => toggleMarkQuestion(currentQuestionIndex)}
                  className="mr-2 w-4 h-4"
                />
                <span className="text-gray-700">Bookmark</span>
              </label>
              <button
                onClick={handleClearResponse}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Response
              </button>
            </div>
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                Save and Next
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                Submit Exam
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar - Timer and Overview */}
      <div className="w-80 bg-gray-50 border-l border-gray-200 p-4">
        {/* Top Buttons */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium"
          >
            Exit
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2"
          >
            Review and Submit
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>

        {/* Timer */}
        <div className="bg-white rounded-lg p-6 mb-6 text-center border border-gray-200">
          <div className={`text-4xl font-bold mb-2 ${isTimeLow ? 'text-red-600' : 'text-gray-900'}`}>
            {time.hours} : {time.minutes} : {time.seconds}
          </div>
          <div className="flex justify-around text-xs text-gray-600">
            <span>Hrs</span>
            <span>Min</span>
            <span>Sec</span>
          </div>
        </div>

        {/* Info Buttons */}
        <div className="space-y-2 mb-6">
          <button
            onClick={() => {
              alert(`Exam: ${currentExam.title}\nDuration: ${currentExam.duration} minutes\nTotal Questions: ${questions.length}\nPoints: ${currentExam.totalPoints}`)
            }}
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            About Test
          </button>
          <button
            onClick={() => {
              alert('Instructions:\n1. Read each question carefully\n2. Select your answer\n3. You can bookmark questions for review\n4. Use Clear Response to remove your answer\n5. Submit when you are ready')
            }}
            className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-left transition-colors"
          >
            Read Instructions
          </button>
        </div>

        {/* Overview */}
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Overview</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Questions:</span>
              <span className="font-medium">{questions.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Visited:</span>
              <span className="font-medium">{visited.size}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Not Visited:</span>
              <span className="font-medium">{notVisited}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Answered:</span>
              <span className="font-medium text-green-600">{answered.size}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Not Answered:</span>
              <span className="font-medium text-red-600">{notAnswered}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Marked to review:</span>
              <span className="font-medium text-purple-600">{markedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Bookmarked:</span>
              <span className="font-medium">{markedCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full transform transition-all">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Are you sure you want to submit?</h3>
              <p className="text-gray-600">
                Once you submit, you will not be able to change your answers. Please review your responses before submitting.
              </p>
            </div>

            {/* Stats Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-gray-900">{Object.keys(currentAttempt.answers).length}</div>
                  <div className="text-xs text-gray-600">Answered</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{questions.length - Object.keys(currentAttempt.answers).length}</div>
                  <div className="text-xs text-gray-600">Not Answered</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{markedQuestions.size}</div>
                  <div className="text-xs text-gray-600">Marked</div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all transform hover:scale-105"
              >
                Yes, Submit Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExamTaking
