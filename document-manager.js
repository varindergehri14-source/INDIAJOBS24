const DOCUMENT_KEYS = ['passportPhoto', 'signature', 'leftThumb', 'aadhaarCard', 'categoryCertificate', 'ewsCertificate', 'experienceCertificate', 'educationCertificate', 'domicileCertificate', 'identityProof'];

function getDocumentFieldMeta(key) {
  return DOCUMENT_KEYS.includes(key) ? key : null;
}

async function uploadDocument(file, key) {
  const documentKey = getDocumentFieldMeta(key);
  if (!documentKey) throw new Error('Invalid document key');

  const reader = new FileReader();
  return new Promise((resolve, reject) => {
    reader.onload = () => {
      const documentRecord = {
        name: file.name,
        type: file.type,
        size: file.size,
        url: reader.result
      };
      resolve({ key: documentKey, document: documentRecord });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function getDocument(key) {
  const profile = await getProfile();
  return profile?.documents?.[key] || null;
}

async function removeDocument(key) {
  const profile = await getProfile();
  if (!profile) return;
  delete profile.documents[key];
  await saveProfile(profile);
}
