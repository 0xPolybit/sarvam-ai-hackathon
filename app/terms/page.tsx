import { CreatorLink, InfoPage } from "../InfoPage";

export const metadata = { title: "Terms of Service · Parley" };

export default function Terms() {
  return <InfoPage title="Terms of Service">
    <p>These terms govern your use of Parley, a language learning app offered by Swastik Biswas. By using Parley, you agree to these terms. If you do not agree, please stop using the app.</p>

    <h2>Learning with Parley</h2>
    <p>Use Parley for personal language practice. Lessons, AI responses, translations, pronunciation feedback and city guides can contain mistakes. Check important information with a fluent speaker or an appropriate professional before relying on it, especially in emergencies.</p>

    <h2>Your account and progress</h2>
    <p>You can practise as a guest or sign in with Google where available. If you need a parent or guardian’s permission to use Parley under applicable law, get it before using the app. Keep your account secure and sign out on shared devices.</p>
    <p>Clearing browser data can erase guest progress. Export a copy of any progress you want to keep. The <a href="/privacy">Privacy Policy</a> explains sync, storage and deletion.</p>

    <h2>What you share</h2>
    <p>You keep your rights to the material you submit. You give Parley and its service providers permission to process it as needed to provide the features you choose. Only submit material you have permission to use, including other people’s voices and photos.</p>

    <h2>Fair use of the service</h2>
    <p>Do not use Parley to break the law, harass others, violate their rights, bypass access controls, interfere with the app or overload its services with automated requests. Access may be limited or suspended to address abuse or protect other users.</p>

    <h2>Content and outside services</h2>
    <p>Parley’s lessons, illustrations, recordings, code and branding belong to their respective creators. Ask permission before redistributing them unless applicable law or a separate licence already allows it. Third-party services and linked sites have their own terms.</p>

    <h2>Availability and responsibility</h2>
    <p>Parley is provided as available. Features may change or stop working, and uninterrupted access, accurate answers and recovery of lost progress cannot be guaranteed. To the extent permitted by law, Swastik Biswas is not liable for indirect losses arising from use of Parley. These terms preserve rights and remedies that the law does not allow you to waive.</p>

    <h2>Leaving Parley and changes to these terms</h2>
    <p>You may stop using Parley at any time and delete your account from Profile. Updated terms will appear here with a revised date. If you disagree with an update, stop using Parley. For questions, contact Swastik Biswas on <CreatorLink />.</p>
  </InfoPage>;
}
