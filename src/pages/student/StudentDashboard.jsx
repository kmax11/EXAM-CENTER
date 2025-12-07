import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useExamStore } from '../../store/examStore'
import { useAuthStore } from '../../store/authStore'
import { format } from 'date-fns'

function StudentDashboard() {
  const { exams, fetchExams, loading } = useExamStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchExams()
  }, [fetchExams])

  const filteredExams = exams.filter((exam) => {
    const now = new Date()
    const startTime = new Date(exam.startTime)
    const endTime = new Date(exam.endTime)

    if (filter === 'upcoming') {
      return startTime > now && exam.status === 'published'
    }
    if (filter === 'completed') {
      return endTime < now || exam.status === 'completed'
    }
    return true
  })

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Academic</h1>
          
          {/* User Profile */}
          <div className="flex items-center mb-6">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold mr-3">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500">Student</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            <Link
              to="/dashboard"
              className="flex items-center px-4 py-3 bg-blue-50 text-blue-600 rounded-lg font-medium"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Dashboard
            </Link>
            <Link
              to="/results"
              className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
            >
              <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Results
            </Link>
          </nav>
        </div>

        {/* Logout */}
        <div className="mt-auto p-6">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
          >
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        <div className="flex-1 p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>

          {/* New Update Section */}
          <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">New Update!</h2>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-600 mb-4">
                  Welcome to the Exam Center! Test your knowledge with our interactive quiz. Practice with multiple-choice questions and track your progress.
                </p>
                <div className="flex gap-3">
                  <Link
                    to="/quiz"
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:shadow-lg font-medium transition-all transform hover:scale-105"
                  >
                    Start Quiz
                  </Link>
                  <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium">
                    Read Update
                  </button>
                </div>
              </div>
              <div className="ml-6">
                <div className="w-32 h-32 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Section */}
          <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Activity</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Presence</span>
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-2xl font-bold text-gray-900">100%</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Test</span>
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-2xl font-bold text-gray-900">{filteredExams.length}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Exam</span>
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                </div>
                <p className="text-2xl font-bold text-gray-900">{filteredExams.filter(e => {
                  const now = new Date()
                  const endTime = new Date(e.endTime)
                  return endTime < now || e.status === 'completed'
                }).length}</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">This Week</span>
                  <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-2xl font-bold text-gray-900">5</p>
              </div>
            </div>
          </div>

          {/* Exams List - Upcoming */}
          <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Exams</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading exams...</p>
              </div>
            ) : (() => {
              const now = new Date()
              const upcoming = exams.filter((exam) => {
                const startTime = new Date(exam.startTime)
                return startTime > now && exam.status === 'published'
              })

              return upcoming.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">No upcoming exams.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcoming.map((exam) => (
                    <div key={exam.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{exam.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{exam.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>⏱️ {exam.duration} min</span>
                            <span>❓ {exam.totalQuestions} questions</span>
                            <span>📅 {format(new Date(exam.startTime), 'MMM dd, yyyy')}</span>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          Upcoming
                        </span>
                      </div>
                      <div className="flex justify-end mt-4">
                        <Link
                          to={`/exam/${exam.id}`}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>

          {/* Completed Exams Section */}
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Completed Exams</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading exams...</p>
              </div>
            ) : (() => {
              const now = new Date()
              const completed = exams.filter((exam) => {
                const endTime = new Date(exam.endTime)
                return endTime < now || exam.status === 'completed'
              })

              return completed.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-gray-600 font-medium">No completed exams yet</p>
                  <p className="text-gray-500 text-sm mt-2">Complete your first exam to see it here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {completed.map((exam) => (
                    <div key={exam.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{exam.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{exam.description}</p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>⏱️ {exam.duration} min</span>
                            <span>❓ {exam.totalQuestions} questions</span>
                            <span>📅 Completed: {format(new Date(exam.endTime), 'MMM dd, yyyy')}</span>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Completed
                        </span>
                      </div>
                      <div className="flex justify-end mt-4">
                        <Link
                          to={`/exam/${exam.id}/results`}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium text-sm transition-colors"
                        >
                          View Results
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )
            })()}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="w-80 bg-blue-50 p-6">
          <div className="bg-white rounded-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Go Premium!</h2>
            <p className="text-gray-600 text-sm mb-4">
              Unlock advanced features and get access to premium exam content.
            </p>
            <ul className="space-y-2 mb-4">
              <li className="flex items-center text-sm text-gray-700">
                <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Unlimited exam attempts
              </li>
              <li className="flex items-center text-sm text-gray-700">
                <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Detailed analytics
              </li>
              <li className="flex items-center text-sm text-gray-700">
                <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Priority support
              </li>
            </ul>
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
              Upgrade Premium Now!
            </button>
          </div>

          <div className="bg-white rounded-lg p-6">
            <h3 className="font-bold text-gray-900 mb-4">Testimony</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-gray-300 rounded-full mr-2"></div>
                  <span className="font-medium text-sm">John Doe</span>
                </div>
                <p className="text-xs text-gray-600">Great platform for exam preparation!</p>
              </div>
              <div>
                <div className="flex items-center mb-2">
                  <div className="w-8 h-8 bg-gray-300 rounded-full mr-2"></div>
                  <span className="font-medium text-sm">Jane Smith</span>
                </div>
                <p className="text-xs text-gray-600">Helped me ace my exams. Highly recommended!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard
