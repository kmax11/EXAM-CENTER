
const API_BASE_URL = 'https://opentdb.com/api.php'
const TOKEN_URL = 'https://opentdb.com/api_token.php?command='


const decodeHtml = (text) => {
  const textarea = document.createElement('textarea')
  textarea.innerHTML = text
  return textarea.value
}

/**
 * Fetch questions from Open Trivia DB API
 * @param {number} amount 
 * @param {string} category 
 * @param {string} difficulty 
 * @returns {Promise<Array>}
 */
export const fetchTriviaQuestions = async (amount = 10, category = null, difficulty = null) => {
  try {
    // Obtain or reuse session token to reduce rate limits and duplicates
    const getToken = async () => {
      try {
        const cached = localStorage.getItem('otdb_token')
        if (cached) return cached
        const res = await fetch(`${TOKEN_URL}request`)
        const data = await res.json()
        if (data?.response_code === 0 && data?.token) {
          localStorage.setItem('otdb_token', data.token)
          return data.token
        }
        return null
      } catch {
        return null
      }
    }

    const token = await getToken()
    const params = new URLSearchParams({
      amount: amount.toString(),
      type: 'multiple', // Only multiple choice questions
    })

    // Map category names to API category IDs
    const categoryMap = {
      'General': 9,
      'Science': 17,
      'History': 23,
      'Geography': 22,
      'Mathematics': 19,
      'Sports': 21,
      'Entertainment': null,
    }

    if (category && categoryMap[category]) {
      params.append('category', categoryMap[category])
    }

    if (difficulty) {
      params.append('difficulty', difficulty.toLowerCase())
    }

    if (token) {
      params.append('token', token)
    }

    // Add timeout to prevent hanging
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

    try {
      const response = await fetch(`${API_BASE_URL}?${params.toString()}`, {
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()

      // Handle token issues: reset if necessary
      if (data.response_code === 4) {
        // Token empty due to all questions exhausted; reset and retry once
        try {
          await fetch(`${TOKEN_URL}reset&token=${token}`)
          localStorage.removeItem('otdb_token')
        } catch {}
        const newToken = await getToken()
        if (newToken) {
          params.set('token', newToken)
          const retryRes = await fetch(`${API_BASE_URL}?${params.toString()}`)
          const retryData = await retryRes.json()
          data.response_code = retryData.response_code
          data.results = retryData.results
        }
      }

      if (data.response_code === 0 && data.results && data.results.length > 0) {
        // Transform API questions to our format
        return data.results.map((q, index) => ({
          id: `q${index + 1}`,
          type: 'mcq',
          question: decodeHtml(q.question),
          options: [
            ...q.incorrect_answers.map(a => decodeHtml(a)),
            decodeHtml(q.correct_answer),
          ].sort(() => Math.random() - 0.5), // Shuffle options
          correctAnswer: decodeHtml(q.correct_answer),
          points: 10, // Default points
        }))
      } else {
        // Gentle fallback: try without difficulty, then without category
        const fallbackParams = new URLSearchParams(params)
        fallbackParams.delete('difficulty')
        let fallbackData = null
        try {
          const res1 = await fetch(`${API_BASE_URL}?${fallbackParams.toString()}`)
          fallbackData = await res1.json()
        } catch {}
        if (fallbackData && fallbackData.response_code === 0 && fallbackData.results?.length) {
          return fallbackData.results.map((q, index) => ({
            id: `q${index + 1}`,
            type: 'mcq',
            question: decodeHtml(q.question),
            options: [
              ...q.incorrect_answers.map(a => decodeHtml(a)),
              decodeHtml(q.correct_answer),
            ].sort(() => Math.random() - 0.5),
            correctAnswer: decodeHtml(q.correct_answer),
            points: 10,
          }))
        }
        throw new Error('API returned no questions')
      }
    } catch (fetchError) {
      clearTimeout(timeoutId)
      if (fetchError.name === 'AbortError') {
        throw new Error('Request timeout')
      }
      // Handle HTTP 429: backoff and retry once
      if (fetchError.message && fetchError.message.includes('429')) {
        await new Promise(r => setTimeout(r, 1500))
        const retry = await fetch(`${API_BASE_URL}?${params.toString()}`)
        if (retry.ok) {
          const retryData = await retry.json()
          if (retryData.response_code === 0 && retryData.results?.length) {
            return retryData.results.map((q, index) => ({
              id: `q${index + 1}`,
              type: 'mcq',
              question: decodeHtml(q.question),
              options: [
                ...q.incorrect_answers.map(a => decodeHtml(a)),
                decodeHtml(q.correct_answer),
              ].sort(() => Math.random() - 0.5),
              correctAnswer: decodeHtml(q.correct_answer),
              points: 10,
            }))
          }
        }
      }
      throw fetchError
    }
  } catch (error) {
    console.error('Error fetching from Open Trivia DB:', error)
    throw error
  }
}

