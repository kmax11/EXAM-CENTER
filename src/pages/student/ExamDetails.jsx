import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useExamStore } from '../../store/examStore'
import { format } from 'date-fns'

function ExamDetails() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const { currentExam, fetchExamDetails, startExam, loading, setExamConfig } = useExamStore()
  const [category, setCategory] = useState('General')
  const [difficulty, setDifficulty] = useState('medium')
  const [totalQuestions, setTotalQuestions] = useState(10)
  const [showConfigModal, setShowConfigModal] = useState(false)

  useEffect(() => {
    fetchExamDetails(examId)
  }, [examId, fetchExamDetails])

  useEffect(() => {
    if (currentExam) {
      setCategory(currentExam.category || 'General')
      setDifficulty('medium')
      setTotalQuestions(currentExam.totalQuestions || 10)
    }
  }, [currentExam])

  const handleStartExam = async () => {
    // Open configuration modal first so user can choose
    setShowConfigModal(true)
  }

  const handleConfirmConfig = async () => {
    // Persist user selection to store config and start
    setExamConfig(examId, { category, difficulty, totalQuestions })
    await startExam(examId)
    navigate(`/exam/${examId}/take`)
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <p className="mt-2 text-gray-600">Loading exam details...</p>
      </div>
    )
  }

  if (!currentExam) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">Exam not found.</p>
        <Link to="/dashboard" className="btn-primary mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const now = new Date()
  const startTime = new Date(currentExam.startTime)
  const endTime = new Date(currentExam.endTime)
  const canStart = startTime <= now && endTime >= now && currentExam.status === 'published'

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/dashboard" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
        ← Back to Dashboard
      </Link>

      <div className="card">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{currentExam.title}</h1>
        <p className="text-gray-600 mb-6">{currentExam.description}</p>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Exam Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-medium">{currentExam.duration} minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Questions:</span>
                <span className="font-medium">{currentExam.totalQuestions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Points:</span>
                <span className="font-medium">{currentExam.totalPoints}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Randomized:</span>
                <span className="font-medium">{currentExam.isRandomized ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Schedule</h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-600">Start Time:</span>
                <p className="font-medium">{format(startTime, 'MMM dd, yyyy HH:mm')}</p>
              </div>
              <div>
                <span className="text-gray-600">End Time:</span>
                <p className="font-medium">{format(endTime, 'MMM dd, yyyy HH:mm')}</p>
              </div>
            </div>
          </div>
        </div>

        {showConfigModal && (
          <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Choose Your Quiz Settings</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-400"
                  >
                    <option>General</option>
                    <option>Mathematics</option>
                    <option>Science</option>
                    <option>History</option>
                    <option>Geography</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-400"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Total Questions</label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-md p-2 bg-white focus:ring-2 focus:ring-blue-400"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmConfig}
                  className="px-4 py-2 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:shadow-lg"
                >
                  Start Quiz
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">Instructions</h3>
          <ul className="list-disc list-inside text-sm text-blue-800 space-y-1">
            <li>Read each question carefully before answering</li>
            <li>You have {currentExam.duration} minutes to complete the exam</li>
            <li>Answers are auto-saved as you work</li>
            <li>You can navigate between questions using the navigation buttons</li>
            <li>Once you submit, you cannot change your answers</li>
            {currentExam.isRandomized && (
              <li>Questions are randomized for each student</li>
            )}
          </ul>
        </div>

        <div className="flex justify-end space-x-4">
          {!canStart && startTime > now && (
            <div className="text-yellow-600">
              This exam will be available starting {format(startTime, 'MMM dd, yyyy HH:mm')}
            </div>
          )}
          {!canStart && endTime < now && (
            <div className="text-red-600">
              This exam has ended
            </div>
          )}
          {canStart && (
            <button type="button" onClick={handleStartExam} className="btn-primary">
              Start Exam
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ExamDetails

