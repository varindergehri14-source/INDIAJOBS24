const FIELD_MATCHERS = [
  { key: 'fullName', patterns: ['candidate name', 'applicant name', 'full name', 'name'] },
  { key: 'fatherName', patterns: ['father name', "father's name", 'parent name'] },
  { key: 'motherName', patterns: ['mother name', "mother's name"] },
  { key: 'dob', patterns: ['date of birth', 'dob', 'birth date'] },
  { key: 'gender', patterns: ['gender', 'sex'] },
  { key: 'nationality', patterns: ['nationality'] },
  { key: 'mobileNumber', patterns: ['mobile', 'contact number', 'phone'] },
  { key: 'email', patterns: ['email', 'e-mail'] },
  { key: 'category', patterns: ['category', 'reservation category'] },
  { key: 'aadharNumber', patterns: ['aadhaar', 'aadhar'] },
  { key: 'panNumber', patterns: ['pan'] }
];

function normalizeLabel(text) {
  return text.trim().toLowerCase().replace(/[\s:]+/g, ' ');
}

function getFieldLabel(element) {
  if (!element) return '';
  const label = document.querySelector(`label[for="${element.id}"]`);
  if (label) return label.innerText;
  if (element.placeholder) return element.placeholder;
  if (element.name) return element.name;
  return element.getAttribute('aria-label') || '';
}

function mapField(label) {
  const normalized = normalizeLabel(label);
  for (const matcher of FIELD_MATCHERS) {
    if (matcher.patterns.some((pattern) => normalized.includes(pattern))) {
      return matcher.key;
    }
  }
  return null;
}

async function scanFormTargets() {
  const inputs = Array.from(document.querySelectorAll('input, textarea, select'));
  const fields = [];
  for (const element of inputs) {
    const label = getFieldLabel(element);
    const key = mapField(label);
    if (key) {
      fields.push({ element, key, label, type: element.type || element.tagName.toLowerCase() });
    }
  }
  return fields;
}

async function fillPage(profile) {
  const scan = await scanFormTargets();
  const summary = [];
  scan.forEach(({ element, key, label, type }) => {
    const value = profile[key];
    if (!value) return;
    if (type === 'checkbox') {
      element.checked = Boolean(value);
    } else if (type === 'radio') {
      element.checked = element.value === value;
    } else {
      element.value = value;
    }
    summary.push({ label, value, confidence: 95 });
  });
  return summary;
}

async function uploadSavedDocument(element, profile) {
  if (!element || !profile.documents) return null;
  const label = normalizeLabel(getFieldLabel(element));
  const mapping = {
    'passport photograph': 'passportPhoto',
    'signature': 'signature',
    'left thumb impression': 'leftThumb',
    'aadhar card': 'aadhaarCard'
  };
  const key = Object.keys(mapping).find((key) => label.includes(key));
  if (!key) return null;
  const doc = profile.documents[mapping[key]];
  if (!doc) return null;
  const file = await fetch(doc.url).then((res) => res.blob());
  const dataTransfer = new DataTransfer();
  const fileName = doc.name || key + '.png';
  dataTransfer.items.add(new File([file], fileName, { type: file.type }));
  element.files = dataTransfer.files;
  return { label, doc: doc.name }; 
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTO_FILL') {
    chrome.storage.local.get(['profile'], async (store) => {
      const summary = await fillPage(store.profile || {});
      sendResponse({ summary });
    });
    return true;
  }

  if (message.type === 'SCAN_FORM') {
    scanFormTargets().then((fields) => sendResponse({ fields }));
    return true;
  }
});
