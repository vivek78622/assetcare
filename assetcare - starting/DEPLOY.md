# Firebase Hosting Deployment

## Setup

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase project:
```bash
firebase init hosting
```

4. Update `.firebaserc` with your project ID:
```json
{
  "projects": {
    "default": "your-actual-firebase-project-id"
  }
}
```

## Deploy

```bash
npm run deploy
```

## Manual Steps

1. Build and export:
```bash
npm run build
```

2. Deploy to Firebase:
```bash
firebase deploy --only hosting
```

## Environment Variables

Make sure to set up your Firebase config in `.env.local`:
```
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```