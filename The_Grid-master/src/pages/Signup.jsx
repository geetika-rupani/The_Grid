import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../lib/api'

export default function Signup() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    displayName: '',
    role: 'player', // Default role
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const validateForm = () => {
    if (!formData.username.trim()) {
      return 'Username is required.'
    }

    if (formData.username.length < 3) {
      return 'Username must be at least 3 characters long.'
    }

    if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      return 'Username can only contain letters, numbers, and underscores.'
    }

    if (!formData.email.trim()) {
      return 'Email is required.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return 'Email is not valid.'
    }

    if (!formData.displayName.trim()) {
      return 'Display name is required.'
    }

    if (!formData.password) {
      return 'Password is required.'
    }

    if (formData.password.length < 6) {
      return 'Password must be at least 6 characters long.'
    }

    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match.'
    }

    const validRoles = ['player', 'captain']
    if (!validRoles.includes(formData.role)) {
      return 'Invalid role selected.'
    }

    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)

    try {
      console.log('Attempting signup with:', { username: formData.username, email: formData.email, displayName: formData.displayName })
      const data = await authApi.signup(
        formData.username,
        formData.email,
        formData.displayName,
        formData.password,
        formData.role,
      )
      console.log('Signup successful:', data)

      // Redirect to login page after successful signup
      navigate('/login')
    } catch (err) {
      console.error('Signup error:', err)
      setError(err.message || 'Signup failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">

            <div className="login-logo">
              &gt;_ THE GRID<span className="blink">_</span>
            </div>
            <p className="login-subtitle">Create Account</p>

            <div className="grid-card p-4">
              {error && (
                <div className="grid-alert grid-alert-danger p-3 mb-3 rounded">
                  ⚠ {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="username" className="grid-label">Username</label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    className="form-control grid-input"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="username"
                    autoComplete="username"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="grid-label">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-control grid-input"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                    autoComplete="email"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="displayName" className="grid-label">Display Name</label>
                  <input
                    id="displayName"
                    name="displayName"
                    type="text"
                    className="form-control grid-input"
                    value={formData.displayName}
                    onChange={handleChange}
                    placeholder="Your Display Name"
                    autoComplete="name"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="role" className="grid-label">Role</label>
                  <select
                    id="role"
                    name="role"
                    className="form-control grid-input"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="player">Player</option>
                    <option value="captain">Team Captain</option>
                  </select>
                  <small className="form-text text-muted" style={{ color: 'var(--text-muted)' }}>
                    Select your role. Team captains can manage teams and members.
                  </small>
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="grid-label">Password</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    className="form-control grid-input"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="confirmPassword" className="grid-label">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    className="form-control grid-input"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-grid w-100"
                  disabled={loading}
                >
                  {loading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
                </button>
              </form>

              <div className="mt-3 text-center">
                <button
                  className="btn btn-link p-0"
                  onClick={() => navigate('/login')}
                  style={{ color: 'var(--accent)', textDecoration: 'none' }}
                >
                  Already have an account? Login
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}