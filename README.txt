CHATNOVA - STARTER PROJECT

Files:
- index.html: application pages and UI structure
- style.css: responsive green/dark styling
- firebase.js: Firebase app, Auth and Firestore initialization
- app.js: registration, login, forgot password, auth state and sign out

NEXT STEPS
1. Open firebase.js.
2. Replace the five placeholder values in firebaseConfig with your Firebase web app config.
3. Save the file.
4. Run this project using the VS Code Live Server extension, or use a local static server.
   Do not open index.html directly as a file:// URL; ES modules need an HTTP server.
5. In Firebase Authentication, ensure Email/Password is enabled.

IMPORTANT
- Firebase browser config is not a service-account private key.
- Firestore security rules must be configured before storing or exposing chat data.
- This is the initial authentication-connected scaffold. Real-time chat, user search,
  conversations, message receipts, typing and online status are future build steps.
