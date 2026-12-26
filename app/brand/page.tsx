import type { Metadata } from "next";
import { color, font, motion, radius, space, type, world } from "../../brand/tokens";
import Auto from "../Auto";
import { Logo, Pom, moods } from "../Pom";
import { Stone } from "../RoadMap";
import { Ticket } from "../Ticket";
import "./brand.css";

export const metadata: Metadata = { title: "Parley brand sheet" };

const roles: Record<keyof typeof color, string> = {
  yellow: "The one main action, and where you are now",
  yellowEdge: "Bottom edge of yellow keys",
  yellowSoft: "Tickets and tags",
  green: "Progress, correct answers, links",
  greenEdge: "Wordmark and text on soft green",
  greenSoft: "Language bridges and built words",
  coral: "Text when an answer needs another try",
  coralEdge: "Border for a missed answer",
  coralSoft: "Surface for a missed answer",
  ink: "Text and the fare meter",
  muted: "Secondary text",
  outline: "Illustration line",
  road: "Asphalt",
  line: "Key borders and empty track",
  soft: "Quiet surfaces",
  surface: "Screens and cards",
};
const scripts = [
  ["en", "Talk your way there", "Latin"],
  ["hi", "बातों-बातों में पहुँचें", "Devanagari"],
  ["bn", "কথা বলেই পৌঁছে যান", "Bengali"],
  ["kn", "ಮೀಟರ್ ಹಾಕಿ", "Kannada"],
] as const;
const cities = { kn: "Bengaluru", hi: "Delhi", bn: "Kolkata" } as const;
const companions = [
  ["auto", "Pom", "The cheerful auto", "Pom greets you with a double honk and cheers every time you speak up."],
  ["taxi", "Khitkhit", "The grumpy Kolkata taxi", "Khitkhit grumbles at traffic but cracks a smile when you get a phrase right."],
  ["toto", "Tuki", "The curious toto", "Tuki raises an eyebrow at new words. Every so often, a right answer earns a cheeky wink."],
  ["bus", "Dada", "The patient bus", "Dada waits for every passenger and every word. Take your time putting the phrase together."],
] as const;

const moodUse = {
  happy: "Greets and waits",
  cheer: "You got it",
  think: "Asks a question",
  oops: "Try again",
};

const Swatches = ({ names }: { names: (keyof typeof color)[] }) => (
  <div className="swatches">
    {names.map((name) => (
      <div key={name}>
        <span style={{ background: color[name] }} />
        <strong>{name}</strong>
        <span>{color[name]}</span>
        <p>{roles[name]}</p>
      </div>
    ))}
  </div>
);

export default function Brand() {
  return (
    <div className="brand">
      <div className="brand-top" style={{ background: world.kn.sky }}>
        <div>
          <Logo size={56} />
          <h1>Talk your way there.</h1>
          <p>
            Parley teaches the few phrases that get you across an Indian city,
            starting from a language you already speak. It should feel like a
            chatty auto ride: bright, quick and on your side.
          </p>
        </div>
        <Pom size={260} mood="cheer" />
      </div>

      <section>
        <h2>Logo</h2>
        <div className="tiles">
          <div>
            <Logo size={48} />
          </div>
          <div style={{ background: color.yellow }}>
            <Logo size={48} />
          </div>
          <div style={{ background: world.bn.sky }}>
            <Logo size={48} />
          </div>
          <div>
            <img src="/icon.svg" alt="Parley mark" width="96" height="96" />
            <img src="/icon.svg" alt="" width="40" height="40" />
            <img src="/icon.svg" alt="" width="20" height="20" />
          </div>
        </div>
        <p>
          An auto’s face inside a speech bubble. Keep clear space of half the
          mark on every side. Place it on white, yellow or a city sky.
          Use the mark alone below 20px, and never recolour or tilt it.
        </p>
      </section>

      <section id="mascots">
        <h2>Pom and friends</h2>
        <div className="tiles companions">
          {companions.map(([vehicle, name, role, story]) => (
            <div key={vehicle} className="column">
              <Pom vehicle={vehicle} size={132} />
              <h3>{name}</h3>
              <strong>{role}</strong>
              <p>{story}</p>
            </div>
          ))}
        </div>
        <p>
          Pom takes the lead. Khitkhit helps you connect languages and type
          phrases, Tuki asks about meanings and translations, and Dada guides
          word order and listening.
        </p>
      </section>

      <section>
        <h2>How they react</h2>
        <div className="tiles">
          {moods.map((mood) => (
            <div key={mood} className="column">
              <Pom size={132} mood={mood} />
              <strong>{mood}</strong>
              <span>{moodUse[mood]}</span>
            </div>
          ))}
        </div>
        <p>
          Show one companion at a time. All four share Pom’s reactions and
          never scold a learner for a mistake.
        </p>
      </section>

      <section>
        <h2>Colour</h2>
        <Swatches names={["yellow", "green", "coral", "ink"]} />
        <Swatches names={["yellowSoft", "greenSoft", "coralSoft", "surface"]} />
        <Swatches names={["yellowEdge", "greenEdge", "coralEdge", "outline"]} />
        <Swatches names={["muted", "line", "soft", "road"]} />
      </section>

      <section>
        <h2>City worlds</h2>
        <div className="tiles worlds">
          {(["kn", "hi", "bn"] as const).map((city) => (
            <div
              key={city}
              style={
                {
                  background: world[city].sky,
                  "--blocks": world[city].blocks,
                } as React.CSSProperties
              }
            >
              <Auto city={city} />
              <div style={{ background: world[city].ground }}>
                <strong>{cities[city]}</strong>
                <span>sky {world[city].sky}</span>
                <span>ground {world[city].ground}</span>
                <span>blocks {world[city].blocks}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Typography</h2>
        <p>
          Baloo, one rounded family drawn by Ek Type for every script the app
          teaches. Open source under the SIL licence.
        </p>
        <div className="tiles">
          {scripts.map(([language, sample, script]) => (
            <div key={language} className="column">
              <span className="sample" lang={language}>
                {sample}
              </span>
              <strong>{font[language].replace(" Variable", "")}</strong>
              <span>{script}</span>
            </div>
          ))}
        </div>
        <div className="scale">
          {Object.entries(type).map(([name, [size, line, weight]]) => (
            <div key={name}>
              <span style={{ font: `var(--type-${name})` }}>Where to today?</span>
              <span>
                {name}, {size}/{line}, {weight}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Components</h2>
        <div className="tiles parts">
          <div className="column">
            <button className="key primary">Start: Say hello</button>
            <button className="key primary" disabled>
              Check answer
            </button>
            <button className="key">Please use the meter</button>
            <button className="key" data-wrong="true">
              How much?
            </button>
          </div>
          <div className="stones">
            <div>
            <Stone state="done" number={1} label="Completed" />
            <Stone state="now" number={2} />
            <Stone state="open" number={3} />
            <Stone state="locked" number={4} label="Locked" />
            </div>
            <article className="meter">
              <span>Practice fare</span>
              <strong>₹210</strong>
              <span className="saving">₹40 lower</span>
            </article>
          </div>
          <div>
            <Ticket
              city="Bengaluru"
              code="BLR"
              number={1}
              language="kn"
              native="ನಮಸ್ಕಾರ"
              roman="Namaskara"
              meaning="Hello"
              meaningLanguage="en"
            />
          </div>
        </div>
      </section>

      <section>
        <h2>Shape, space and motion</h2>
        <div className="rulers">
          <div>
            {Object.entries(radius).map(([name, value]) => (
              <span key={name} className="corner">
                <span style={{ borderTopLeftRadius: Math.min(value, 56) }} />
                {name === "full" ? "full" : `${name} ${value}`}
              </span>
            ))}
          </div>
          <div>
            {Object.entries(space).map(([name, value]) => (
              <span key={name} className="gap">
                <span style={{ width: value }} />
                {name} {value}
              </span>
            ))}
          </div>
          <div>
            {Object.entries(motion).map(([name, value]) => (
              <span key={name}>
                <strong>{name}</strong> {value}ms
              </span>
            ))}
            <span>
              Keys sink 4px when pressed. Everything stops when the phone asks
              for reduced motion.
            </span>
          </div>
        </div>
      </section>

      <section>
        <h2>Voice</h2>
        <div className="voice">
          <div>
            <strong>Say</strong>
            <p>Try again. Starts with “Na…”</p>
            <p>Hop in!</p>
            <p>₹40 off!</p>
          </div>
          <div>
            <strong>Skip</strong>
            <p>Incorrect answer.</p>
            <p>Begin your learning journey</p>
            <p>Congratulations on your achievement!</p>
          </div>
        </div>
      </section>
    </div>
  );
}
