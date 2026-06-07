const statusEl = document.getElementById('status');
const authSection = document.getElementById('auth-section');
const launchSection = document.getElementById('launch-section');
const fillFormButton = document.getElementById('fill-form');
const reviewFormButton = document.getElementById('review-form');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const openDashboard = document.getElementById('open-dashboard');

function setStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
}

chrome.storage.local.get(['authToken', 'profile'], (result) => {
  if (result.authToken) {
    authSection.classList.add('hidden');
    launchSection.classList.remove('hidden');
    setStatus('Ready to fill forms with saved profile data.', 'success');
  } else {
    authSection.classList.remove('hidden');
    launchSection.classList.add('hidden');
    setStatus('Please login or register to use GovtjobfillerAI.', 'warning');
  }
});

loginBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_PAGE', page: 'login' });
  setStatus('Opening login page...', 'info');
});

registerBtn.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_PAGE', page: 'register' });
  setStatus('Opening registration page...', 'info');
});

fillFormButton.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { type: 'AUTO_FILL' }, (response) => {
      if (response && response.summary) {
        setStatus('AI has filled detected fields. Please verify before submission.', 'success');
      } else {
        setStatus('No fillable government form fields detected on this page.', 'error');
      }
    });
  });
});

reviewFormButton.addEventListener('click', () => {
  setStatus('Review functionality is coming soon in the dashboard.', 'info');
});

openDashboard.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_PAGE', page: 'dashboard' });
});
