import { CreatorLink, InfoPage } from "../InfoPage";
import { Pom } from "../Pom";

export const metadata = { title: "Credits · Parley" };

export default function Credits() {
  return <InfoPage title="Credits">
    <div className="credits-art" aria-hidden="true">
      {(["auto", "bus", "taxi", "toto"] as const).map(vehicle =>
        <Pom key={vehicle} vehicle={vehicle} mood="cheer" size={94} />)}
    </div>
    <h2>Made by Swastik Biswas</h2>
    <p>I built Parley to help people practise the words they’ll reach for on their first ride through a new city.</p>
    <div className="info-links"><CreatorLink /><a href="https://github.com/0xPolybit">GitHub</a></div>

    <h2>To my testers</h2>
    <p>Thank you to my dad, my mom, my sister and my girlfriend for testing Parley. It means a lot to have people I love take the time to try something I built. I’m grateful for your help.</p>

    <h2>Built with</h2>
    <p><a href="https://www.sarvam.ai/">Sarvam AI</a> powers speech and language practice. Parley runs on Next.js and Cloudflare, with Better Auth for sign-in.</p>
    <p>The Baloo 2 family from Ek Type gives Parley its lettering across scripts. Icons are from Hugeicons.</p>
  </InfoPage>;
}
