import { useEffect, useState } from 'react'
import { useExamStore } from '../../store/examStore'
import { format } from 'date-fns'

function Results() {
  const { exams, fetchExams, loading, results, loadResults } = useExamStore()
  const [completedExams, setCompletedExams] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    fetchExams()
    const loaded = loadResults()
    setHistory(loaded)
  }, [fetchExams])

  useEffect(() => {
    // Filter completed exams
    const now = new Date()
    const completed = exams.filter((exam) => {
      const endTime = new Date(exam.endTime)
      return endTime < now || exam.status === 'completed'
    })
    setCompletedExams(completed)
  }, [exams])

  // Use persisted results
  useEffect(() => {
    setHistory(results)
  }, [results])

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <p className="mt-2 text-gray-600">Loading results...</p>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Previous Exam Results</h1>

      {history.length === 0 ? (
        <div className="card text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-600 text-lg font-medium">No exam results yet</p>
          <p className="text-gray-500 text-sm mt-2">Complete your first exam to see results here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {history.map((result) => (
            <div key={result.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{result.examTitle}</h3>
                  <p className="text-sm text-gray-600">
                    Completed on {format(new Date(result.completedAt), 'MMMM dd, yyyy at HH:mm')}
                  </p>
                </div>
                <div className={`px-4 py-2 rounded-full text-lg font-bold ${
                  result.score >= 80
                    ? 'bg-green-100 text-green-800'
                    : result.score >= 60
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {result.score}%
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{result.correctAnswers}</div>
                  <div className="text-sm text-gray-600">Correct Answers</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-red-600 mb-1">{result.totalQuestions - result.correctAnswers}</div>
                  <div className="text-sm text-gray-600">Incorrect</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{result.duration}</div>
                  <div className="text-sm text-gray-600">Minutes Taken</div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Questions:</span>
                  <span className="font-medium">{result.totalQuestions}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Results

