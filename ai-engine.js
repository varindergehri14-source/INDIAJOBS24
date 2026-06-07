const AI_FIELD_PATTERNS = {
  fullName: ['candidate name', 'applicant name', 'full name', 'name'],
  fatherName: ['father name', "father's name"],
  motherName: ['mother name', "mother's name"],
  dob: ['date of birth', 'dob', 'birth date'],
  gender: ['gender', 'sex'],
  category: ['category', 'reservation'],
  nationality: ['nationality'],
  email: ['email', 'e-mail'],
  mobileNumber: ['mobile', 'phone'],
  aadharNumber: ['aadhaar', 'aadhar'],
  panNumber: ['pan']
};

function getSemanticFieldMatch(label) {
  const normalized = label.trim().toLowerCase();
  for (const [key, patterns] of Object.entries(AI_FIELD_PATTERNS)) {
    if (patterns.some((pattern) => normalized.includes(pattern))) {
      return { key, confidence: 0.96 };
    }
  }
  return { key: null, confidence: 0.5 };
}

async function fetchGPTPrediction(prompt) {
  const response = await fetch('http://localhost:4000/api/ai/semantic-match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  });
  return response.json();
}

function buildAiPrompt(label, context) {
  return `Map the field label to a government application profile property. Label: ${label}. Context: ${context}`;
}

async function semanticMapField(label, context = 'Indian government job application form') {
  const fallback = getSemanticFieldMatch(label);
  try {
    const aiResponse = await fetchGPTPrediction(buildAiPrompt(label, context));
    if (aiResponse && aiResponse.match) {
      return { key: aiResponse.match, confidence: aiResponse.confidence || 0.9 };
    }
  } catch (error) {
    console.warn('AI semantic mapping fallback to rule based', error);
  }
  return fallback;
}
