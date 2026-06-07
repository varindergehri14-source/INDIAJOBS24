const FIELD_MATCHES = [
  { key: 'fullName', patterns: ['candidate name', 'applicant name', 'full name', 'name'] },
  { key: 'fatherName', patterns: ['father name', "father's name", 'parent name'] },
  { key: 'motherName', patterns: ['mother name', "mother's name"] },
  { key: 'dob', patterns: ['date of birth', 'dob', 'birth date'] },
  { key: 'gender', patterns: ['gender', 'sex'] },
  { key: 'nationality', patterns: ['nationality'] },
  { key: 'maritalStatus', patterns: ['marital status', 'marital'] },
  { key: 'mobileNumber', patterns: ['mobile', 'contact number', 'phone'] },
  { key: 'alternateMobileNumber', patterns: ['alternate mobile', 'alternate phone'] },
  { key: 'emailAddress', patterns: ['email', 'e-mail'] },
  { key: 'category', patterns: ['category', 'reservation category'] },
  { key: 'subCategory', patterns: ['sub category', 'sub-category'] },
  { key: 'domicileState', patterns: ['domicile state', 'state of domicile'] },
  { key: 'religion', patterns: ['religion'] },
  { key: 'identificationMark', patterns: ['identification mark'] },
  { key: 'aadhaarNumber', patterns: ['aadhaar', 'aadhar'] },
  { key: 'panNumber', patterns: ['pan'] }
];

function normalizeLabel(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getFieldLabel(element: HTMLElement) {
  const inputElement = element as HTMLInputElement;
  const label = document.querySelector(`label[for="${inputElement.id}"]`);
  if (label?.textContent) return label.textContent;
  if (inputElement.placeholder) return inputElement.placeholder;
  if (inputElement.name) return inputElement.name;
  return inputElement.getAttribute('aria-label') || '';
}

function mapField(label: string) {
  const normalized = normalizeLabel(label);
  return FIELD_MATCHES.find((matcher) => matcher.patterns.some((pattern) => normalized.includes(pattern)))?.key || null;
}

function getInputs() {
  return Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select'));
}

function fillInput(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: any) {
  if (element instanceof HTMLInputElement && element.type === 'checkbox') {
    element.checked = Boolean(value);
    element.dispatchEvent(new Event('change', { bubbles: true }));
    return;
  }
  if (element instanceof HTMLInputElement && element.type === 'radio') {
    if (element.value.toLowerCase() === String(value).toLowerCase()) {
      element.checked = true;
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }
  if (value !== undefined && value !== null) {
    element.value = String(value);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function findUploadFields() {
  return Array.from(document.querySelectorAll<HTMLInputElement>('input[type="file"]'));
}

async function scanFields() {
  const fields = getInputs().map((element) => {
    const label = getFieldLabel(element);
    const value = element instanceof HTMLInputElement && element.type === 'checkbox'
      ? String(element.checked)
      : element instanceof HTMLInputElement && element.type === 'radio'
      ? element.checked
        ? element.value
        : ''
      : element.value || '';
    return { element, label, type: element.tagName.toLowerCase(), key: mapField(label), value };
  });
  return fields;
}

async function fillForm(profile: Record<string, any>) {
  const fields = await scanFields();
  const summary: Array<{ label: string; value: string; confidence: number }> = [];
  fields.forEach(({ element, label, key }) => {
    if (!key || profile[key] === undefined || profile[key] === null) return;
    fillInput(element, profile[key]);
    summary.push({ label, value: String(profile[key]), confidence: 0.95 });
  });
  return summary;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AUTO_FILL') {
    chrome.storage.local.get(['profile'], async (result) => {
      const summary = await fillForm(result.profile || {});
      sendResponse({ summary });
    });
    return true;
  }

  if (message.type === 'SCAN_FORM') {
    scanFields().then((fields) => sendResponse({ fields: fields.map((field) => ({ label: field.label, type: field.type })) }));
    return true;
  }
});
