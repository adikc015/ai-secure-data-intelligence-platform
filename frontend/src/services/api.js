import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

export async function analyzeLogs(data) {
  const response = await axios.post(`${API_BASE_URL}/api/v1/analyze`, data)
  return response.data
}
