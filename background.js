const API_BASE_URL = 'http://localhost:4000/api';

chrome.runtime.onInstalled.addListener(() => {
  console.log('GovtjobfillerAI installed');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'FETCH_PROFILE') {
    chrome.storage.local.get(['authToken', 'profile'], (result) => {
      sendResponse({ profile: result.profile, authToken: result.authToken });
    });
    return true;
  }

  if (message.type === 'SAVE_PROFILE') {
    chrome.storage.local.set({ profile: message.profile }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  if (message.type === 'SHOW_NOTIFICATION') {
    chrome.notifications.create('', {
      type: 'basic',
      title: message.title,
      message: message.message
    });
    sendResponse({ success: true });
    return true;
  }
});

async function fetchServer(path, method = 'GET', body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  return response.json();
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTH_REQUEST') {
    fetchServer(message.path, message.method, message.body, message.token)
      .then((data) => sendResponse({ data }))
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }

  if (message.type === 'OPEN_PAGE') {
    const pageMap = {
      login: 'login.html',
      register: 'register.html',
      dashboard: 'dashboard.html'
    };
    const page = pageMap[message.page] || 'popup.html';
    chrome.tabs.create({ url: chrome.runtime.getURL(page) });
    sendResponse({ success: true });
    return true;
  }
});
