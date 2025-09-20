// AWS Secrets Manager integration (currently unused)
// This file is kept for future AWS integration but not currently used
// The application uses Firebase configuration from environment variables

export function getSecret(secretName: string): Promise<string> {
  throw new Error('AWS Secrets Manager not configured. Use environment variables instead.');
}

export function getFirebaseConfig() {
  // Return Firebase config from environment variables
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  };
}