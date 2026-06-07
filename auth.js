const BACKEND_URL = 'http://localhost:4000/api';

async function backendRequest(path, method = 'POST', body = {}, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${BACKEND_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  return response.json();
}

async function loginUser(email, password) {
  return backendRequest('/auth/login', 'POST', { email, password });
}

async function registerUser(payload) {
  return backendRequest('/auth/register', 'POST', payload);
}

async function requestEmailOtp(email) {
  return backendRequest('/auth/email-otp', 'POST', { email });
}

async function verifyOtp(email, code) {
  return backendRequest('/auth/verify-otp', 'POST', { email, code });
}

async function refreshToken(token) {
  return backendRequest('/auth/refresh', 'POST', {}, token);
}
