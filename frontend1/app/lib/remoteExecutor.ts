import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export async function runRemoteCode(
  language: string,
  code: string
): Promise<string> {
  const res = await axios.post(`${API_BASE}/api/execute`, {
    language,
    code,
  });

  return res.data.output;
}
