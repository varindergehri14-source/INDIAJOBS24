const localStorageService = {
  get(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => resolve(result[key]));
    });
  },
  set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, () => resolve(true));
    });
  },
  remove(key) {
    return new Promise((resolve) => {
      chrome.storage.local.remove([key], () => resolve(true));
    });
  }
};

async function saveProfile(profile) {
  return localStorageService.set('profile', profile);
}

async function getProfile() {
  return localStorageService.get('profile');
}

async function saveAuthToken(token) {
  return localStorageService.set('authToken', token);
}

async function getAuthToken() {
  return localStorageService.get('authToken');
}

async function clearSession() {
  await localStorageService.remove('authToken');
  await localStorageService.remove('profile');
}
