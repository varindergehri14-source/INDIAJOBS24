const logoutButton = document.getElementById('logout');
const applicationsList = document.getElementById('applications-list');
const notificationsList = document.getElementById('notifications-list');

async function fetchData(path) {
  const token = await getAuthToken();
  const response = await fetch(`http://localhost:4000/api/${path}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.json();
}

async function renderApplications() {
  const data = await fetchData('applications');
  if (!data.applications) {
    applicationsList.textContent = 'No applications found.';
    return;
  }
  applicationsList.innerHTML = data.applications.map((app) => {
    return `<div class="card"><strong>${app.job_name}</strong><p>${app.department || 'Department unavailable'}</p><p>Status: ${app.status || 'Unknown'}</p><p>Applied: ${app.application_date || 'N/A'}</p></div>`;
  }).join('');
}

async function renderNotifications() {
  const data = await fetchData('notifications');
  if (!data.notifications) {
    notificationsList.textContent = 'No notifications found.';
    return;
  }
  notificationsList.innerHTML = data.notifications.map((note) => {
    return `<div class="card"><strong>${note.title}</strong><p>${note.message}</p><p>${note.scheduled_at ? 'Scheduled: ' + new Date(note.scheduled_at).toLocaleDateString() : ''}</p></div>`;
  }).join('');
}

logoutButton.addEventListener('click', async () => {
  await clearSession();
  window.location.href = 'popup.html';
});

renderApplications();
renderNotifications();
