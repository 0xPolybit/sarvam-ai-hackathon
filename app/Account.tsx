import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { clearLearner, restoreLearner, syncLearner, type Learner } from "../lib/accountSync";
import { browserStorage, useStorageOwner } from "../lib/browserStorage";
import { appLanguageNames, type AppLanguage, type translate } from "../content/ui";
import { missionOrder, readFirstDay } from "../lib/firstDay";
import { reviews } from "../lib/review";
import { streetDay } from "../lib/street";
import City from "./City";
import { HugeiconsIcon } from "@hugeicons/react";
import { ShuffleIcon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { languageOrder, type LanguageCode } from "../content/languages";
import { Pom } from "./Pom";

type State = { enabled: boolean; user?: Learner };
type T = (label: Parameters<typeof translate>[1]) => string;
const AccountContext = createContext<State & { pending?: boolean }>({ enabled: false });

export function AccountProvider({ children, loading }: { children: ReactNode; loading: ReactNode }) {
  const [account, setAccount] = useState<State | null>(null);
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/progress", { cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]) })
      .then(async response => {
        if (!response.ok) throw Error();
        const { enabled, user, data } = await response.json();
        if (controller.signal.aborted) return;
        if (user) restoreLearner(user, data);
        else useStorageOwner("");
        setAccount({ enabled, user });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          useStorageOwner("");
          setAccount({ enabled: false });
        }
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!account?.user) return;
    const id = account.user.id;
    let timer: ReturnType<typeof setTimeout>;
    let version = 0;
    function queue() {
      const generation = ++version;
      clearTimeout(timer);
      setPending(true);
      timer = setTimeout(() => {
        syncLearner(id).then(() => {
          if (version === generation) setPending(false);
        }).catch(() => {
          if (version === generation) timer = setTimeout(queue, 30000);
        });
      }, 800);
    }
    queue();
    window.addEventListener("online", queue);
    window.addEventListener("parley-save", queue);
    return () => {
      version++;
      clearTimeout(timer);
      window.removeEventListener("online", queue);
      window.removeEventListener("parley-save", queue);
    };
  }, [account]);

  if (!account) return loading;
  return <AccountContext.Provider value={{ ...account, pending }}>{children}</AccountContext.Provider>;
}

function guestName() {
  try {
    const profile = JSON.parse(browserStorage.getItem("parley-profile") ?? "{}");
    return typeof profile.name === "string" ? profile.name.trim() : "";
  } catch {
    return "";
  }
}

const skies = ["#ff976c", "#4fbaff", "#b692ff", "#ff85b4", "#44d6ba", "#ffce50"];
const vehicles = ["auto", "bus", "taxi", "toto"] as const;
const combinations = skies.length * languageOrder.length * vehicles.length;

function Portrait({ t }: { t: T }) {
  const [seed, setSeed] = useState(() => {
    const saved = Number(browserStorage.getItem("parley-avatar") ?? -1);
    return Number.isInteger(saved) && saved >= 0 && saved < combinations
      ? saved : Math.floor(Math.random() * combinations);
  });
  useEffect(() => {
    if (browserStorage.getItem("parley-avatar") !== String(seed)) {
      browserStorage.setItem("parley-avatar", String(seed));
    }
  }, [seed]);

  const scene = Math.floor(seed / vehicles.length);
  return <div className="portrait">
    <div key={seed} className="portrait-art" style={{ backgroundColor: skies[Math.floor(scene / languageOrder.length)] }}>
      <City code={languageOrder[scene % languageOrder.length]} />
      <Pom vehicle={vehicles[seed % vehicles.length]} mood="happy" size={96} />
    </div>
    <button aria-label={t("Shuffle picture")}
      onClick={() => setSeed((seed + 1 + Math.floor(Math.random() * (combinations - 1))) % combinations)}>
      <HugeiconsIcon icon={ShuffleIcon} size={21} strokeWidth={2.2} />
    </button>
  </div>;
}

export function Profile({ routeKey, t, known, language, course, changeLanguage }: {
  t: T;
  routeKey: string;
  known: LanguageCode[];
  language: AppLanguage;
  course: string;
  changeLanguage: () => void;
}) {
  const { user, pending } = useContext(AccountContext);
  const day = readFirstDay(routeKey);
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + index);
    const stamp = streetDay(date);
    return { date, active: browserStorage.getItem(routeKey + "-practice-" + stamp) === "1" ||
      browserStorage.getItem(routeKey + "-street-day-" + stamp) === "1" };
  });
  const preferred = Number(browserStorage.getItem(routeKey + "-minutes"));
  const [nickname, setNickname] = useState(() => browserStorage.getItem("parley-nickname") ?? "");
  const [editing, setEditing] = useState(false);
  const name = nickname || user?.name || guestName();
  return <section className="content profile-page">
    <h1>{t("Profile")}</h1>
    <div className="profile-identity">
      <Portrait t={t} />
      <div>
        {editing ? <form className="nickname" onSubmit={event => {
          event.preventDefault();
          const value = String(new FormData(event.currentTarget).get("nickname") ?? "").trim();
          browserStorage.setItem("parley-nickname", value);
          setNickname(value);
          setEditing(false);
        }}>
          <input autoFocus name="nickname" maxLength={50} defaultValue={name} dir="auto" aria-label={t("Your name")} />
          <button className="link">{t("Continue")}</button>
        </form> : <h2 dir="auto"><button className="edit-name" title={t("Your name")}
          onClick={() => setEditing(true)}>{name || t("Guest")} <span aria-hidden="true">✎</span></button></h2>}
        {user ? <>
          <p dir="auto">{user.email}</p>
          <p role="status">{pending ? t("Sync pending") : t("Progress saved")}</p>
        </> : name && <p>{t("Guest")}</p>}
      </div>
    </div>
    <div className="profile-course">
      <h2>{course}</h2>
      <div className="practice-week">
        {week.map(({ date, active }) => <span key={streetDay(date)} data-active={active}
          aria-label={date.toLocaleDateString(language) + (active ? " ✓" : " —")}>
          {date.getDate()}{active && "✓"}
        </span>)}
      </div>
      <dl>
        <div>
          <dt>{t("Daily review")}</dt>
          <dd><select aria-label={t("Minutes")} defaultValue={[5, 10, 15].includes(preferred) ? preferred : 5}
            onChange={event => browserStorage.setItem(routeKey + "-minutes", event.target.value)}>
            {[5, 10, 15].map(n => <option key={n} value={n}>{n} {t("Minutes")}</option>)}
          </select></dd>
        </div>
        <div><dt>{t("Say from memory")}</dt><dd>{[...reviews(routeKey).values()].filter(r => r.level > 0).length}</dd></div>
        <div><dt>{t("Conversations finished")}</dt><dd>{missionOrder.filter(mission => day[mission]?.talked).length}/{missionOrder.length}</dd></div>
        <div>
          <dt>{t("Languages I know")}</dt>
          <dd>{known.map(code => appLanguageNames[code]).join(", ")}</dd>
        </div>
        <div>
          <dt>{t("App language")}</dt>
          <dd><button className="link" onClick={changeLanguage} aria-label={t("Change app language")}>
            {appLanguageNames[language]} <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} size={18} />
          </button></dd>
        </div>
      </dl>
    </div>
    <Account t={t} />
    <InfoLinks t={t} />
  </section>;
}

function InfoLinks({ t, onboarding = false }: { t: T; onboarding?: boolean }) {
  return <div className="info-links">
    <a href="/privacy" target="_blank" rel="noreferrer">{t("Privacy")}</a>
    <a href="/terms" target="_blank" rel="noreferrer">{t("Terms of Service")}</a>
    {!onboarding && <a href="/credits" target="_blank" rel="noreferrer">{t("Credits")}</a>}
  </div>;
}

export function Account({ t, finish }: { t: T; finish?: () => void }) {
  const { enabled, user, pending } = useContext(AccountContext);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const consent = useRef<HTMLInputElement>(null);
  if (!enabled || (user && finish)) {
    return finish ? <button className="key primary" onClick={finish}>{t("Continue")}</button> : null;
  }

  async function action(path: "sign-in/social" | "sign-out" | "delete-user") {
    if (busy) return;
    if (path === "delete-user" && !confirm(t("Delete account") + " · " + user?.email + "?")) return;
    setError(false);
    setBusy(true);
    try {
      if (path === "sign-out" && user && pending) await syncLearner(user.id);
      const login = path === "sign-in/social";
      const response = await fetch("/api/auth/" + path, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(login ? { provider: "google", callbackURL: "/", disableRedirect: true } : {}),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error();
      if (login) {
        const { url } = await response.json();
        if (new URL(url).origin !== "https://accounts.google.com") throw Error();
        sessionStorage.setItem("parley-import", consent.current?.checked ? "yes" : "route");
        finish?.();
        location.assign(url);
      } else {
        clearLearner();
        location.reload();
      }
    } catch {
      setBusy(false);
      setError(true);
    }
  }

  return <div className="account-panel">
    {user ? <>
      <a href="/api/progress" download="parley-account.json">{t("Export progress")}</a>
      <button className="key" disabled={busy} onClick={() => action("sign-out")}>{t("Sign out")}</button>
      <button className="link" disabled={busy} onClick={() => action("delete-user")}>{t("Delete account")}</button>
    </> : <>
      <label className="photo-line">
        <input ref={consent} type="checkbox" defaultChecked />
        {t("Save progress from this device")}
      </label>
      <button type="button" className="key google-login" disabled={busy} onClick={() => action("sign-in/social")}>
        <img src="/google-g.svg" width={20} height={20} alt="" />
        {t("Continue with Google")}
      </button>
      {finish && <button className="key primary" disabled={busy} onClick={finish}>{t("Continue as guest")}</button>}
    </>}
    {error && <p role="alert">{t("Try again")}</p>}
    {finish && <InfoLinks t={t} onboarding />}
  </div>;
}
