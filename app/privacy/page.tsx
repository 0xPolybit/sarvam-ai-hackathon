export default function Privacy() {
  return <main><article className="content">
    <h1>Parley privacy</h1>
    <p>You can learn as a guest. Progress stays in this browser unless you sign in or export a file.</p>
    <h2>Google sign-in</h2>
    <p>Google provides your account identifier, name, email and profile picture. Parley uses Better Auth and Cloudflare D1 to store your account, sign-in credentials, sessions and learning progress. Sessions can include IP address and browser information.</p>
    <p>When you sign in, you can include this device’s guest progress. Signed-in progress syncs automatically, including courses, reviews, favourites, activity dates, scores and preferences. The guest copy remains on this device.</p>
    <h2>Practice</h2>
    <p>Photos, speech, typed answers and chat requests use Sarvam for the features you choose. The voice comparison recorder stays on your device. We exclude recordings, photos, saved photo lessons and conversation history from cloud progress. Cloudflare Turnstile checks access.</p>
    <h2>Your controls</h2>
    <p>Use My phrases to sign out or delete your account. You may need to sign in again before deletion. Deleting removes your Parley account and synced progress. It does not delete guest data, exported files or data on other devices. Clear site data to remove browser copies.</p>
    <a href="/">Return to Parley</a>
  </article></main>;
}
