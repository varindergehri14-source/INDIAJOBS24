const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const mobileInput = document.getElementById('mobile');
const registerSubmit = document.getElementById('register-submit');
const registerMessage = document.getElementById('register-message');

async function handleRegister() {
  registerMessage.textContent = 'Creating your account...';
  const response = await fetch('http://localhost:4000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailInput.value, password: passwordInput.value, mobileNumber: mobileInput.value })
  });
  const data = await response.json();
  if (data.token) {
    await saveAuthToken(data.token);
    registerMessage.textContent = 'Registration successful. You can now close this window.';
  } else {
    registerMessage.textContent = data.error || 'Registration failed. Please try again.';
  }
}

registerSubmit.addEventListener('click', handleRegister);
