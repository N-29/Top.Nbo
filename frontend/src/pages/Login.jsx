import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export default function Login() {
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(username, password)
      } else {
        await register({ username, email, password })
      }
      navigate('/nairobi')
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    return (
      <section className="page">
        <div className="card" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h2>Signed in as {user.username}</h2>
          <p className="muted">
            Subscription:{' '}
            <strong>{user.subscription_active ? 'Active' : 'Inactive'}</strong>
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="button" className="btn" onClick={() => navigate('/nairobi')}>
              Open Nairobi Map
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/report')}>
              File a Report
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="card" style={{ maxWidth: '460px', margin: '0 auto' }}>
        <div className="tab-group" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError('') }}
          >
            Log in
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError('') }}
          >
            Create Account
          </button>
        </div>

        <h1>{mode === 'login' ? 'Log in' : 'Create Account'}</h1>
        <p className="muted small">
          {mode === 'login'
            ? 'Access your reports and subscribed Nairobi maps.'
            : 'Register an account to submit reports and subscribe.'}
        </p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          {mode === 'register' && (
            <>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </>
          )}

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            minLength={mode === 'register' ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn" style={{ marginTop: '1.15rem', width: '100%' }} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create Account'}
          </button>
        </form>
      </div>
    </section>
  )
}
