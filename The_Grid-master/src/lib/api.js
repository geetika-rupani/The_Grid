const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("grid_token");
}

function buildHeaders(customHeaders = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...customHeaders,
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export async function apiGet(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "GET",
    headers: buildHeaders(),
  });
  return handleResponse(response);
}

export async function apiPost(path, body = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function apiPut(path, body = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PUT",
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function apiPatch(path, body = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "PATCH",
    headers: buildHeaders(),
    body: JSON.stringify(body),
  });
  return handleResponse(response);
}

export async function apiDelete(path) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "DELETE",
    headers: buildHeaders(),
  });
  return handleResponse(response);
}

export const authApi = {
  login: (username, password) => apiPost("/auth/login", { username, password }),
  register: (username, email, displayName, password) => apiPost("/auth/register", { username, email, displayName, password }),
  signup: (username, email, displayName, password, role = 'player') => apiPost("/auth/register", { username, email, displayName, password, role }),
  me: () => apiGet("/auth/me"),
};

export const challengeApi = {
  list: () => apiGet("/challenges"),
  submitFlag: (challengeId, flag) =>
    apiPost(`/challenges/${challengeId}/submit`, { flag }),
};

export const scoreboardApi = {
  list: () => apiGet("/scoreboard"),
};

export const teamsApi = {
  list: () => apiGet("/teams"),
  bySlug: (slug) => apiGet(`/teams/${slug}`),
};

export const captainApi = {
  createTeam: (teamData) => apiPost("/captain/team/create", teamData),
  inviteMember: (username) => apiPost("/captain/team/invite", { username }),
  removeMember: (userId) => apiDelete(`/captain/team/remove-member?userId=${userId}`),
  getTeamDetails: () => apiGet("/captain/team/details"),
  submitFlag: (challengeId, flag) => apiPost("/captain/team/submit-flag", { challengeId, flag }),
  getChallenges: () => apiGet("/challenges"),
};

export const adminApi = {
  listChallenges: () => apiGet("/admin/challenges"),
  createChallenge: (payload) => apiPost("/admin/challenge", payload),
  updateChallenge: (id, payload) => apiPut(`/admin/challenge/${id}`, payload),
  deleteChallenge: (id) => apiDelete(`/admin/challenge/${id}`),
  getUsers: () => apiGet("/admin/users"),
  banUser: (userId, isBanned) => apiPatch("/admin/ban-user", { userId, isBanned }),
  getSubmissions: () => apiGet("/admin/submissions"),
  gameControl: (action) => apiPost("/admin/game-control", { action }),
  stats: () => apiGet("/admin/stats"),
};

export function persistToken(token) {
  localStorage.setItem("grid_token", token);
}

export function clearToken() {
  localStorage.removeItem("grid_token");
}
