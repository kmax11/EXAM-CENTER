import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useExamStore } from '../../store/examStore'

function ExamResults() {
  const { examId } = useParams()
  const { currentExam, currentAttempt, fetchExamDetails } = useExamStore()

  useEffect(() => {
    if (!currentExam) {
      fetchExamDetails(examId)
    }
  }, [examId, currentExam, fetchExamDetails])

  if (!currentExam || !currentAttempt) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <p className="mt-2 text-gray-600">Loading results...</p>
      </div>
    )
  }

  // Calculate score (mock - in real app, this would come from backend)
  const questions = currentExam.questions || []
  let correctCount = 0
  let totalPoints = 0
  let earnedPoints = 0

  questions.forEach((q) => {
    totalPoints += q.points
    const answer = currentAttempt.answers[q.id]?.answer
    if (q.type === 'mcq' || q.type === 'truefalse') {
      if (answer === q.correctAnswer) {
        correctCount++
        earnedPoints += q.points
      }
    }
    // For short answer and file upload, we'd need backend grading
  })

  const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Results</h1>
        <p className="text-gray-600 mb-6">{currentExam.title}</p>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-blue-600">{percentage}%</div>
            <div className="text-sm text-gray-600 mt-1">Score</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-green-600">{correctCount}/{questions.length}</div>
            <div className="text-sm text-gray-600 mt-1">Correct Answers</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-purple-600">{earnedPoints}/{totalPoints}</div>
            <div className="text-sm text-gray-600 mt-1">Points Earned</div>
          </div>
        </div>

        {currentAttempt.submittedAt && (
          <div className="text-sm text-gray-600 mb-6">
            Submitted on: {new Date(currentAttempt.submittedAt).toLocaleString()}
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Review Answers</h2>
        <div className="space-y-6">
          {questions.map((q, index) => {
            const answer = currentAttempt.answers[q.id]?.answer
            const isCorrect = q.type === 'mcq' || q.type === 'truefalse' 
              ? answer === q.correctAnswer 
              : null

            return (
              <div key={q.id} className="border-b pb-6 last:border-b-0">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Question {index + 1}
                  </h3>
                  {isCorrect !== null && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        isCorrect
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  )}
                </div>
                <p className="text-gray-800 mb-3">{q.question}</p>
                
                {q.type === 'mcq' || q.type === 'truefalse' ? (
                  <div className="space-y-2">
                    <div>
                      <span className="font-medium text-gray-700">Your Answer: </span>
                      <span className={isCorrect ? 'text-green-600' : 'text-red-600'}>
                        {answer || 'Not answered'}
                      </span>
                    </div>
                    {!isCorrect && (
                      <div>
                        <span className="font-medium text-gray-700">Correct Answer: </span>
                        <span className="text-green-600">{q.correctAnswer}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <span className="font-medium text-gray-700">Your Answer: </span>
                    <span className="text-gray-600">
                      {q.type === 'fileupload' 
                        ? (answer ? answer.name : 'No file uploaded')
                        : (answer || 'Not answered')}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link to="/dashboard" className="btn-primary">
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}

export default ExamResults

