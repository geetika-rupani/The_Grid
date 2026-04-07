import { useState, useEffect } from 'react'
import { captainApi } from '../lib/api'

export default function CaptainDashboard() {
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [inviteUsername, setInviteUsername] = useState('')
  const [flag, setFlag] = useState('')
  const [challenges, setChallenges] = useState([])

  useEffect(() => {
    loadTeamDetails()
    loadChallenges()
  }, [])

  const loadTeamDetails = async () => {
    try {
      const data = await captainApi.getTeamDetails()
      setTeam(data.team)
    } catch (err) {
      setError('Failed to load team details')
      console.error('Team details error:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadChallenges = async () => {
    try {
      const data = await captainApi.getChallenges()
      setChallenges(data.challenges)
    } catch (err) {
      console.error('Failed to load challenges:', err)
    }
  }

  const handleInvite = async (e) => {
    e.preventDefault()
    if (!inviteUsername.trim()) return

    try {
      await captainApi.inviteMember(inviteUsername)
      setInviteUsername('')
      loadTeamDetails() // Refresh team data
      alert('Member invited successfully!')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRemoveMember = async (memberId) => {
    if (!confirm('Are you sure you want to remove this member?')) return

    try {
      await captainApi.removeMember(memberId)
      loadTeamDetails() // Refresh team data
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSubmitFlag = async (challengeId) => {
    if (!flag.trim()) return

    try {
      const result = await captainApi.submitFlag(challengeId, flag)
      alert(result.message)
      if (result.isCorrect) {
        loadTeamDetails() // Refresh score
        setFlag('')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) {
    return <div className="container mt-4">Loading...</div>
  }

  return (
    <div className="container mt-4">
      <h1 className="mb-4">Team Captain Dashboard</h1>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {team ? (
        <div className="row">
          {/* Team Overview */}
          <div className="col-md-4">
            <div className="card mb-4">
              <div className="card-header">
                <h5>Team Overview</h5>
              </div>
              <div className="card-body">
                <h6>{team.name}</h6>
                <p className="text-muted">Score: {team.score}</p>
                <p className="text-muted">Members: {team.members.length}</p>
              </div>
            </div>

            {/* Invite Member */}
            <div className="card mb-4">
              <div className="card-header">
                <h5>Invite Member</h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleInvite}>
                  <div className="mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Username"
                      value={inviteUsername}
                      onChange={(e) => setInviteUsername(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">
                    Invite
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="col-md-8">
            <div className="card mb-4">
              <div className="card-header">
                <h5>Team Members</h5>
              </div>
              <div className="card-body">
                <div className="list-group">
                  {team.members.map((member) => (
                    <div key={member._id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{member.displayName}</strong>
                        <small className="text-muted ms-2">@{member.username}</small>
                      </div>
                      {member._id !== team.captain._id && (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleRemoveMember(member._id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Flag */}
            <div className="card mb-4">
              <div className="card-header">
                <h5>Submit Flag</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <select className="form-select mb-3" id="challengeSelect">
                    <option value="">Select Challenge</option>
                    {challenges.map((challenge) => (
                      <option key={challenge.id} value={challenge.id}>
                        {challenge.name} ({challenge.value} pts)
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter flag"
                    value={flag}
                    onChange={(e) => setFlag(e.target.value)}
                  />
                </div>
                <button
                  className="btn btn-success"
                  onClick={() => {
                    const challengeId = document.getElementById('challengeSelect').value
                    if (challengeId) handleSubmitFlag(challengeId)
                  }}
                >
                  Submit Flag
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="alert alert-warning">
          You haven't created a team yet. Please create one to access captain features.
        </div>
      )}
    </div>
  )
}