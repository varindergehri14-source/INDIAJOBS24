const OPEN_PAGES: Record<string, string> = {
  login: 'login.html',
  register: 'register.html',
  dashboard: 'dashboard.html',
  options: 'options.html',
  review: 'review.html'
};

chrome.runtime.onInstalled.addListener(() => {
  console.log('GovtjobfillerAI extension installed');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'OPEN_PAGE') {
    const url = chrome.runtime.getURL(OPEN_PAGES[message.page] || 'popup.html');
    chrome.tabs.create({ url });
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'SHOW_NOTIFICATION') {
    chrome.notifications.create('', {
      type: 'basic',
      iconUrl: chrome.runtime.getURL('icon128.png'),
      title: message.title,
      message: message.message
    });
    sendResponse({ success: true });
    return true;
  }
});
