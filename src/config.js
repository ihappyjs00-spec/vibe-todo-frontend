/**
 * 할 일 API 베이스 URL (끝의 / 제거 후 fetch에 사용).
 * 로컬 백엔드 등으로 바꾸려면 프로젝트 루트에 .env 를 두고
 * VITE_API_BASE=http://localhost:5000/todos 처럼 설정.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE ??
  'https://sunny-todo-backend-865e4ce93097.herokuapp.com/todos'
).replace(/\/$/, '')
