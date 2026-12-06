// src/constants/firebase-config.js
//
// ApexRide - Firebase project configuration.
// NOTE: This config is safe to keep public (it is not a secret API key like
// the Groq key). Firebase security comes from Auth rules / Firestore rules,
// not from hiding this object. Still, replace the placeholders below with
// YOUR new ApexRide Firebase project's values (Project Settings > General >
// Your apps > SDK setup and configuration).

const firebaseConfig = {
  apiKey: "AIzaSyDcLwJ2Y29KkXTbTotXo2WezcFaNLdYJac",
  authDomain: "apexride-570de.firebaseapp.com",
  projectId: "apexride-570de",
  storageBucket: "apexride-570de.firebasestorage.app",
  messagingSenderId: "518199461581",
  appId: "1:518199461581:web:341eb10e391f1eb30e8b84"
};

// Firebase initialize karna (compat SDK - script tags se load hota hai, no bundler needed)
firebase.initializeApp(firebaseConfig);

// Auth aur Google provider globally available rakhna taake auth-nav.js,
// signup.js aur signin.js inhe use kar sakein.
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();
