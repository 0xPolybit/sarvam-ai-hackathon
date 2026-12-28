import { CreatorLink, InfoPage } from "../InfoPage";

export const metadata = { title: "Privacy Policy · Parley" };

export default function Privacy() {
  return <InfoPage title="Privacy Policy">
    <p>Swastik Biswas runs Parley, a language learning app. You can learn as a guest. Even as a guest, some features send requests to online services when you use them.</p>

    <h2>What stays in your browser</h2>
    <p>Parley uses browser storage to remember your chosen name, languages, avatar, settings and learning history. Guest progress stays in that browser until you clear it. Exporting or syncing creates a separate copy. Anyone with access to the same browser profile may be able to see it.</p>

    <h2>Google sign-in and sync</h2>
    <p>If you sign in, Google shares your account ID, name, email address, verification status and profile picture. Parley uses Better Auth and Cloudflare D1 to manage your account. Sign-in records can include encrypted Google tokens, session identifiers, IP address and browser details. A cookie keeps you signed in.</p>
    <p>“Save progress from this device” is checked by default. Uncheck it to skip importing guest progress. A new account can still start with your selected languages and route. The guest copy remains on this device.</p>
    <p>While signed in, Parley automatically syncs your courses, lesson results, favourites, reviews, activity dates, avatar and preferences so you can continue on another device.</p>

    <h2>Voice, photos and AI practice</h2>
    <p>For speech checks, photo reading, translations and coaching, Parley sends the relevant recording, image, text or conversation context to Sarvam AI to process your request. The separate recorder for comparing your own voice plays back locally.</p>
    <p>Cloud progress excludes recordings, photos, saved photo lessons and conversation history. Avoid sharing private documents, personal details or other people’s images and voices without permission.</p>

    <h2>Hosting and other services</h2>
    <p>Cloudflare hosts Parley and processes network and browser information to deliver the app and prevent abuse. When enabled, Turnstile checks that requests come from a person. Passing the check sets a 12-hour access cookie.</p>
    <p>The city guide may request ratings from Google Places using the selected place. Opening a map or another external link takes you to a separate service. Providers apply their own privacy and retention policies to data they process.</p>

    <h2>Keeping, exporting and deleting data</h2>
    <p>Parley keeps your account and synced progress until you delete the account. In Profile, choose Export progress to download a copy or Delete account to remove the account and synced progress. You may need to sign in again first. Signing out alone keeps your account.</p>
    <p>Guests can export a route from My phrases → Parley Passport. Keep downloaded files private. Account deletion leaves guest progress, downloaded files and copies on other devices untouched. Clear site data in each browser and remove downloaded files separately.</p>

    <h2>Questions and requests</h2>
    <p>To ask about access, corrections or deletion, contact Swastik Biswas on <CreatorLink />. Please leave sensitive details out of your first message. Changes to this policy will appear here with a new update date.</p>
  </InfoPage>;
}
