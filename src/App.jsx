import { useEffect, useState } from 'react'
import {
  createTodo,
  deleteTodo,
  fetchTodos,
  updateTodo,
} from './api/todos.js'
import { API_BASE_URL } from './config.js'
import './App.css'

const PRIORITIES = [
  { value: 'low', label: '낮음' },
  { value: 'normal', label: '보통' },
  { value: 'high', label: '높음' },
]

function formatDue(dueAt) {
  if (!dueAt) return null
  const d = new Date(dueAt)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleString('ko-KR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function TodoEditForm({ todo, onSave, onCancel, saving }) {
  const [title, setTitle] = useState(todo.title ?? '')
  const [description, setDescription] = useState(todo.description ?? '')
  const [dueAt, setDueAt] = useState(
    todo.dueAt ? new Date(todo.dueAt).toISOString().slice(0, 16) : '',
  )
  const [priority, setPriority] = useState(todo.priority ?? 'normal')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onSave({
      title: trimmed,
      description: description.trim(),
      dueAt: dueAt === '' ? null : new Date(dueAt).toISOString(),
      priority,
    })
  }

  return (
    <form className="edit-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor={`edit-title-${todo._id}`}>제목</label>
        <input
          id={`edit-title-${todo._id}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div className="field">
        <label htmlFor={`edit-desc-${todo._id}`}>설명</label>
        <textarea
          id={`edit-desc-${todo._id}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="row-2">
        <div className="field">
          <label htmlFor={`edit-due-${todo._id}`}>마감</label>
          <input
            id={`edit-due-${todo._id}`}
            type="datetime-local"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor={`edit-pri-${todo._id}`}>우선순위</label>
          <select
            id={`edit-pri-${todo._id}`}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          저장
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onCancel}
          disabled={saving}
        >
          취소
        </button>
      </div>
    </form>
  )
}

function App() {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newDueAt, setNewDueAt] = useState('')
  const [newPriority, setNewPriority] = useState('normal')
  const [creating, setCreating] = useState(false)

  const [editingId, setEditingId] = useState(null)
  const [patchingId, setPatchingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const load = async () => {
    setError(null)
    setLoading(true)
    try {
      const list = await fetchTodos()
      setTodos(Array.isArray(list) ? list : [])
    } catch (e) {
      setError(e instanceof Error ? e.message : '오류가 발생했습니다.')
      setTodos([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    fetchTodos()
      .then((list) => {
        if (!cancelled) {
          setError(null)
          setTodos(Array.isArray(list) ? list : [])
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : '오류가 발생했습니다.',
          )
          setTodos([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setCreating(true)
    setError(null)
    try {
      const body = {
        title,
        description: newDescription.trim() || undefined,
        priority: newPriority,
      }
      if (newDueAt) body.dueAt = new Date(newDueAt).toISOString()
      await createTodo(body)
      setNewTitle('')
      setNewDescription('')
      setNewDueAt('')
      setNewPriority('normal')
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : '추가에 실패했습니다.')
    } finally {
      setCreating(false)
    }
  }

  const handleToggleComplete = async (todo) => {
    setError(null)
    setPatchingId(todo._id)
    try {
      const updated = await updateTodo(todo._id, {
        completed: !todo.completed,
      })
      setTodos((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t)),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : '상태 변경에 실패했습니다.')
    } finally {
      setPatchingId(null)
    }
  }

  const handleSaveEdit = async (id, patch) => {
    setError(null)
    setPatchingId(id)
    try {
      const updated = await updateTodo(id, patch)
      setTodos((prev) => prev.map((t) => (t._id === id ? updated : t)))
      setEditingId(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : '수정에 실패했습니다.')
    } finally {
      setPatchingId(null)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('이 할 일을 삭제할까요?')) return
    setError(null)
    setDeletingId(id)
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((t) => t._id !== id))
      if (editingId === id) setEditingId(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : '삭제에 실패했습니다.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="app">
      <h1>할 일</h1>
      <p className="sub">
        API: <code>{API_BASE_URL}</code>
        <br />
        Vercel에서는 Heroku 전체 URL을 환경 변수에 넣지 마세요(브라우저 CORS).
        비우면 <code>/api/todos</code> 프록시를 씁니다. 로컬은 기본{' '}
        <code>/todos</code> 프록시입니다. 덮어쓰려면 루트 <code>.env</code>에{' '}
        <code>VITE_API_BASE</code>.
      </p>

      {error ? (
        <div className="banner error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="panel" aria-labelledby="add-heading">
        <h2 id="add-heading">새 할 일</h2>
        <form className="form-grid" onSubmit={handleCreate}>
          <div className="field">
            <label htmlFor="new-title">제목 *</label>
            <input
              id="new-title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="무엇을 할까요?"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-desc">설명</label>
            <textarea
              id="new-desc"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="선택 사항"
            />
          </div>
          <div className="row-2">
            <div className="field">
              <label htmlFor="new-due">마감</label>
              <input
                id="new-due"
                type="datetime-local"
                value={newDueAt}
                onChange={(e) => setNewDueAt(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="new-pri">우선순위</label>
              <select
                id="new-pri"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? '추가 중…' : '추가'}
            </button>
          </div>
        </form>
      </section>

      <div className="list-header">
        <h2>목록</h2>
        <span className="muted">
          {loading ? '불러오는 중…' : `${todos.length}개`}
        </span>
      </div>

      {loading ? (
        <p className="muted">잠시만요…</p>
      ) : todos.length === 0 ? (
        <div className="empty">할 일이 없습니다. 위에서 추가해 보세요.</div>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => {
            const dueLabel = formatDue(todo.dueAt)
            const busy =
              patchingId === todo._id || deletingId === todo._id
            return (
              <li
                key={todo._id}
                className={`todo-card${todo.completed ? ' completed' : ''}`}
              >
                {editingId === todo._id ? (
                  <TodoEditForm
                    todo={todo}
                    saving={busy}
                    onCancel={() => setEditingId(null)}
                    onSave={(patch) => handleSaveEdit(todo._id, patch)}
                  />
                ) : (
                  <>
                    <div className="todo-top">
                      <input
                        type="checkbox"
                        checked={!!todo.completed}
                        onChange={() => handleToggleComplete(todo)}
                        disabled={busy}
                        aria-label="완료 표시"
                      />
                      <div className="todo-body">
                        <p className="todo-title">{todo.title}</p>
                        {todo.description ? (
                          <p className="todo-desc">{todo.description}</p>
                        ) : null}
                        <div className="todo-meta">
                          {todo.priority ? (
                            <span
                              className={`badge ${todo.priority}`}
                            >
                              {
                                PRIORITIES.find((p) => p.value === todo.priority)
                                  ?.label
                              }
                            </span>
                          ) : null}
                          {dueLabel ? (
                            <span className="due">마감 {dueLabel}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <div className="todo-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setEditingId(todo._id)}
                        disabled={busy}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleDelete(todo._id)}
                        disabled={busy}
                      >
                        {deletingId === todo._id ? '삭제 중…' : '삭제'}
                      </button>
                    </div>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default App
