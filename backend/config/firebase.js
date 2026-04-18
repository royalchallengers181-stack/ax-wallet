const admin = require('firebase-admin');

let firebaseApp;

const initFirebase = () => {
  if (!firebaseApp) {
    try {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
        })
      });
      console.log('✅ Firebase Admin initialized');
    } catch (error) {
      console.error('❌ Firebase Admin init error:', error.message);
    }
  }
  return admin;
};

const verifyFirebaseToken = async (idToken) => {
  const adminInstance = initFirebase();
  try {
    const decoded = await adminInstance.auth().verifyIdToken(idToken);
    return { success: true, uid: decoded.uid, phone: decoded.phone_number };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

module.exports = { initFirebase, verifyFirebaseToken };
