const syncButton = document.getElementById('sync-profile');
const syncStatus = document.getElementById('sync-status');
const confidenceInput = document.getElementById('confidence-threshold');

syncButton.addEventListener('click', async () => {
  syncStatus.textContent = 'Syncing profile from backend...';
  const token = await getAuthToken();
  if (!token) {
    syncStatus.textContent = 'Login first from the popup.';
    return;
  }
  try {
    const response = await fetch('http://localhost:4000/api/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    if (data.profile) {
      await saveProfile(data.profile);
      syncStatus.textContent = 'Profile sync completed.';
    } else {
      syncStatus.textContent = 'Unable to sync profile.';
    }
  } catch (err) {
    syncStatus.textContent = 'Network error while syncing profile.';
    console.error(err);
  }
});

confidenceInput.addEventListener('change', () => {
  chrome.storage.local.set({ confidenceThreshold: Number(confidenceInput.value) });
});

chrome.storage.local.get(['confidenceThreshold'], (result) => {
  if (result.confidenceThreshold) {
    confidenceInput.value = result.confidenceThreshold;
  }
});
