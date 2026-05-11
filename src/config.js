/**
 * 할 일 API 베이스 URL (끝의 / 제거).
 *
 * - 로컬 `npm run dev`: 기본 `/todos` → vite.config.js 프록시 → localhost:5000
 * - Vercel 배포: 기본 `/api/todos` → vercel.json 이 Heroku로 프록시 (CORS 회피)
 * - 그 외 정적 호스팅: 기본 Heroku URL (백엔드 CORS 허용 필요)
 *
 * 항상 덮어쓰려면 루트 `.env` 또는 호스팅 환경 변수에 `VITE_API_BASE` 설정.
 * Vercel에서는 Heroku 풀 URL을 넣지 말 것(브라우저 CORS). 비우거나 `/api/todos`.
 */
const HEROKU =
  'https://sunny-todo-backend-865e4ce93097.herokuapp.com/todos'

function resolveApiBase() {
  const envBase = import.meta.env.VITE_API_BASE?.trim()
  if (envBase) return envBase.replace(/\/$/, '')

  if (import.meta.env.VERCEL) return '/api/todos'

  if (import.meta.env.DEV) return '/todos'

  return HEROKU
}

export const API_BASE_URL = resolveApiBase()
