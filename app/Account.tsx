import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { clearLearner, restoreLearner, syncLearner, type Learner } from "../lib/accountSync";
import { browserStorage, useStorageOwner } from "../lib/browserStorage";
import { appLanguageNames, type AppLanguage, type translate } from "../content/ui";
import type { LanguageCode } from "../content/languages";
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

export function Profile({ t, known, language, course, changeLanguage }: {
  t: T;
  known: LanguageCode[];
  language: AppLanguage;
  course: string;
  changeLanguage: () => void;
}) {
  const { user, pending } = useContext(AccountContext);
  const name = user?.name || guestName();
  return <section className="content profile-page">
    <h1>{t("Profile")}</h1>
    <div className="profile-identity">
      <Pom mood="happy" size={82} />
      <div>
        <h2 dir="auto">{name || t("Guest")}</h2>
        {user ? <>
          <p dir="auto">{user.email}</p>
          <p role="status">{pending ? t("Sync pending") : t("Progress saved")}</p>
        </> : name && <p>{t("Guest")}</p>}
      </div>
    </div>
    <h2>{course}</h2>
    <dl>
      <div>
        <dt>{t("Languages I know")}</dt>
        <dd>{known.map(code => appLanguageNames[code]).join(", ")}</dd>
      </div>
      <div>
        <dt>{t("App language")}</dt>
        <dd><button className="link" onClick={changeLanguage} aria-label={t("Change app language")}>
          {appLanguageNames[language]}
        </button></dd>
      </div>
    </dl>
    <Account t={t} />
  </section>;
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
    <a href="/privacy" target="_blank" rel="noreferrer">{t("Privacy")}</a>
  </div>;
}
