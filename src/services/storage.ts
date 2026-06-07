const isChromeExtension = typeof chrome !== 'undefined' && typeof chrome.storage !== 'undefined';

function storageGet(key: string) {
  return new Promise<string | null>((resolve) => {
    if (isChromeExtension) {
      chrome.storage.local.get([key], (result) => resolve(result[key] || null));
    } else {
      resolve(window.localStorage.getItem(key));
    }
  });
}

function storageSet(key: string, value: string) {
  return new Promise<void>((resolve) => {
    if (isChromeExtension) {
      chrome.storage.local.set({ [key]: value }, () => resolve());
    } else {
      window.localStorage.setItem(key, value);
      resolve();
    }
  });
}

function storageRemove(key: string) {
  return new Promise<void>((resolve) => {
    if (isChromeExtension) {
      chrome.storage.local.remove([key], () => resolve());
    } else {
      window.localStorage.removeItem(key);
      resolve();
    }
  });
}

export async function getAuthToken() {
  return storageGet('authToken');
}

export async function saveAuthToken(token: string) {
  await storageSet('authToken', token);
}

export async function clearAuthToken() {
  await storageRemove('authToken');
}

export async function saveProfile(profile: string) {
  await storageSet('profile', profile);
}

export async function getSavedProfile() {
  return storageGet('profile');
}

export async function getLoginHistory() {
  const value = await storageGet('loginHistory');
  if (!value) return [];
  try {
    return JSON.parse(value) as string[];
  } catch {
    return [];
  }
}

export async function addLoginHistory(entry: string) {
  const history = await getLoginHistory();
  const next = [entry, ...history].slice(0, 10);
  await storageSet('loginHistory', JSON.stringify(next));
  return next;
}
