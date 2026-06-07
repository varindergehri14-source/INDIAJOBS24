const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginSubmit = document.getElementById('login-submit');
const loginOtp = document.getElementById('login-otp');
const loginMessage = document.getElementById('login-message');

async function handleLogin() {
  loginMessage.textContent = 'Logging in...';
  const response = await fetch('http://localhost:4000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailInput.value, password: passwordInput.value })
  });
  const data = await response.json();
  if (data.token) {
    await saveAuthToken(data.token);
    loginMessage.textContent = 'Login successful. Close this window and open the popup.';
  } else {
    loginMessage.textContent = data.error || 'Login failed. Please try again.';
  }
}

async function handleOtp() {
  loginMessage.textContent = 'Sending OTP...';
  const response = await fetch('http://localhost:4000/api/auth/email-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailInput.value })
  });
  const data = await response.json();
  loginMessage.textContent = data.message || 'OTP request complete.';
}

loginSubmit.addEventListener('click', handleLogin);
loginOtp.addEventListener('click', handleOtp);
