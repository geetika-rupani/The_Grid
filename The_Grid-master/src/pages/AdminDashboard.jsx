import { useState, useEffect } from 'react'
import { adminApi } from '../lib/api'

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('challenges')
  const [challenges, setChallenges] = useState([])
  const [users, setUsers] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Challenge form
  const [challengeForm, setChallengeForm] = useState({
    name: '',
    category: '',
    value: '',
    description: '',
    flag: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [challengesData, usersData, submissionsData] = await Promise.all([
        adminApi.listChallenges(),
        adminApi.getUsers(),
        adminApi.getSubmissions()
      ])
      setChallenges(challengesData.challenges)
      setUsers(usersData.users)
      setSubmissions(submissionsData.submissions)
    } catch (err) {
      setError('Failed to load data')
      console.error('Load data error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateChallenge = async (e) => {
    e.preventDefault()
    try {
      await adminApi.createChallenge(challengeForm)
      setChallengeForm({ name: '', category: '', value: '', description: '', flag: '' })
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDeleteChallenge = async (id) => {
    if (!confirm('Are you sure you want to delete this challenge?')) return
    try {
      await adminApi.deleteChallenge(id)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleBanUser = async (userId, isBanned) => {
    try {
      await adminApi.banUser(userId, isBanned)
      loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleGameControl = async (action) => {
    try {
      await adminApi.gameControl(action)
      alert(`Game ${action} executed`)
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return <div className="container mt-4">Loading...</div>
  }

  return (
    <div className="container mt-4">
      <h1 className="mb-4">Admin Dashboard</h1>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'challenges' ? 'active' : ''}`}
            onClick={() => setActiveTab('challenges')}
          >
            Challenges
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'submissions' ? 'active' : ''}`}
            onClick={() => setActiveTab('submissions')}
          >
            Submissions
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'game' ? 'active' : ''}`}
            onClick={() => setActiveTab('game')}
          >
            Game Control
          </button>
        </li>
      </ul>

      {/* Challenges Tab */}
      {activeTab === 'challenges' && (
        <div>
          <div className="card mb-4">
            <div className="card-header">
              <h5>Create Challenge</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleCreateChallenge}>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Challenge Name"
                        value={challengeForm.name}
                        onChange={(e) => setChallengeForm({...challengeForm, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Category"
                        value={challengeForm.category}
                        onChange={(e) => setChallengeForm({...challengeForm, category: e.target.value})}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <input
                        type="number"
                        className="form-control"
                        placeholder="Points"
                        value={challengeForm.value}
                        onChange={(e) => setChallengeForm({...challengeForm, value: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <textarea
                        className="form-control"
                        placeholder="Description"
                        value={challengeForm.description}
                        onChange={(e) => setChallengeForm({...challengeForm, description: e.target.value})}
                        rows="3"
                      />
                    </div>
                    <div className="mb-3">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Flag"
                        value={challengeForm.flag}
                        onChange={(e) => setChallengeForm({...challengeForm, flag: e.target.value})}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary">
                      Create Challenge
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h5>Existing Challenges</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Points</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {challenges.map((challenge) => (
                      <tr key={challenge.id}>
                        <td>{challenge.name}</td>
                        <td>{challenge.category}</td>
                        <td>{challenge.value}</td>
                        <td>
                          <span className={`badge ${challenge.isActive ? 'bg-success' : 'bg-secondary'}`}>
                            {challenge.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteChallenge(challenge.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="card">
          <div className="card-header">
            <h5>User Management</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Team</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.username}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.team?.name || 'No team'}</td>
                      <td>
                        <span className={`badge ${user.isBanned ? 'bg-danger' : 'bg-success'}`}>
                          {user.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${user.isBanned ? 'btn-outline-success' : 'btn-outline-danger'}`}
                          onClick={() => handleBanUser(user._id, !user.isBanned)}
                        >
                          {user.isBanned ? 'Unban' : 'Ban'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Submissions Tab */}
      {activeTab === 'submissions' && (
        <div className="card">
          <div className="card-header">
            <h5>Recent Submissions</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Team</th>
                    <th>Challenge</th>
                    <th>Correct</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.slice(0, 50).map((submission) => (
                    <tr key={submission._id}>
                      <td>{submission.user?.username}</td>
                      <td>{submission.team?.name}</td>
                      <td>{submission.challenge?.name}</td>
                      <td>
                        <span className={`badge ${submission.isCorrect ? 'bg-success' : 'bg-danger'}`}>
                          {submission.isCorrect ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td>{new Date(submission.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Game Control Tab */}
      {activeTab === 'game' && (
        <div className="card">
          <div className="card-header">
            <h5>Game Control</h5>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-4">
                <button
                  className="btn btn-success w-100 mb-3"
                  onClick={() => handleGameControl('start')}
                >
                  Start Game
                </button>
              </div>
              <div className="col-md-4">
                <button
                  className="btn btn-warning w-100 mb-3"
                  onClick={() => handleGameControl('stop')}
                >
                  Stop Game
                </button>
              </div>
              <div className="col-md-4">
                <button
                  className="btn btn-danger w-100 mb-3"
                  onClick={() => handleGameControl('reset')}
                >
                  Reset Game
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}