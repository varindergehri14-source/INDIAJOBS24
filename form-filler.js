const FIELD_MAP = {
  fullName: ['fullName', 'candidateName', 'applicantName'],
  fatherName: ['fatherName'],
  motherName: ['motherName'],
  dob: ['dob', 'dateOfBirth'],
  gender: ['gender'],
  nationality: ['nationality'],
  mobileNumber: ['mobileNumber', 'phoneNumber'],
  email: ['emailAddress', 'email'],
  category: ['category', 'reservationCategory'],
  aadharNumber: ['aadhaar', 'aadharNumber'],
  panNumber: ['panNumber']
};

function normalizeName(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function findMatchingField(element, profile) {
  const label = getFieldLabel(element);
  const normalized = normalizeLabel(label);
  for (const [key, aliases] of Object.entries(FIELD_MAP)) {
    if (aliases.some((alias) => normalized.includes(alias.toLowerCase()))) {
      return { key, value: profile[key] };
    }
  }
  return null;
}

async function fillInput(element, value) {
  if (!element || value === undefined || value === null) return false;
  if (element.type === 'radio' || element.type === 'checkbox') {
    element.checked = element.value === value || Boolean(value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

async function fillForm(profile) {
  const elements = Array.from(document.querySelectorAll('input, select, textarea'));
  const summary = [];
  for (const element of elements) {
    const match = findMatchingField(element, profile);
    if (!match) continue;
    const success = await fillInput(element, match.value);
    if (success) {
      summary.push({ field: getFieldLabel(element), value: match.value, confidence: 90 });
    }
  }
  return summary;
}

async function detectFields() {
  const elements = Array.from(document.querySelectorAll('input, select, textarea'));
  return elements.map((element) => ({ label: getFieldLabel(element), type: element.type || element.tagName.toLowerCase() }));
}
