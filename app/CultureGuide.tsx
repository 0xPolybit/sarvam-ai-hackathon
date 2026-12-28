
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { cultureInterests, cultureMapsUrl, culturePlaces, type CultureInterest, type CulturePlace } from "../content/culture";
import type { LanguageCode } from "../content/languages";
import type { AppLanguage, translate } from "../content/ui";
import { recipes } from "../content/recipes";

type Translate = (message: Parameters<typeof translate>[1]) => string;

const labels = {
  sights: "Top sights",
  buildings: "Architecture",
  food: "Local food",
} as const;

export function CultureGuide({ target, city, language, t }: {
  target: LanguageCode;
  city: string;
  language: AppLanguage;
  t: Translate;
}) {
  const [interest, setInterest] = useState<CultureInterest | "all">("all");
  const [ratingsEnabled, setRatingsEnabled] = useState(false);
  useEffect(() => setRatingsEnabled(document.documentElement.dataset.placeRatings === "enabled"), []);
  const places = culturePlaces[target].filter((place) => interest === "all" || place.interest === interest);

  return (
    <section className="culture-guide" aria-labelledby="culture-guide-title">
      <div className="culture-guide-heading">
        <div>
          <h2 id="culture-guide-title">{t("City guide")}</h2>
          <p>{city}</p>
        </div>
        <HugeiconsIcon icon={Location01Icon} size={30} strokeWidth={1.8} />
      </div>
      <div className="culture-filters" role="group" aria-label={t("What do you want to visit?")}>
        <button className="key" type="button" aria-pressed={interest === "all"} onClick={() => setInterest("all")}>{t("All places")}</button>
        {cultureInterests.map((option) => (
          <button className="key" type="button" key={option} aria-pressed={interest === option}
            onClick={() => setInterest(option)}>{t(labels[option])}</button>
        ))}
      </div>
      <div className="culture-places">
        {places.map((place) => <PlaceCard key={place.id} {...{ place, target, language, ratingsEnabled, t }} />)}
      </div>
      {interest === "food" && <RecipeCard target={target} language={language} t={t} />}
    </section>
  );
}

function RecipeCard({ target, language, t }: { target: LanguageCode; language: AppLanguage; t: Translate }) {
  const recipe = recipes[target];
  const numbers = new Intl.NumberFormat(language);

  return (
    <article className="culture-place culture-recipe">
      <div className="culture-recipe-cover">
        <img src={`/recipes/${recipe.id}.webp`} alt={recipe.alt} lang="en"
          loading="lazy" width="640" height="640" />
        <div className="culture-place-main">
          <h3 lang="en">{recipe.name}</h3>
          <p>{t("Servings")} {numbers.format(recipe.servings)} · {numbers.format(recipe.minutes)} {t("min")}</p>
        </div>
      </div>
      <p lang="en">{recipe.context}</p>
      <details>
        <summary>{t("View recipe")}</summary>
        <div className="culture-recipe-method">
          <h4>{t("Ingredients")}</h4>
          <ul lang="en">{recipe.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul>
          <h4>{t("Method")}</h4>
          <ol lang="en">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <a href={recipe.source} target="_blank" rel="noopener noreferrer">{t("Recipe source")}</a>
        </div>
      </details>
    </article>
  );
}

function PlaceCard({ place, target, language, ratingsEnabled, t }: {
  place: CulturePlace;
  target: LanguageCode;
  language: AppLanguage;
  ratingsEnabled: boolean;
  t: Translate;
}) {
  const [rating, setRating] = useState<{ rating: number; count: number } | "loading" | "unavailable" | "failed" | null>(null);
  const mapsUrl = cultureMapsUrl(target, place);

  async function loadRating() {
    setRating("loading");
    try {
      const params = new URLSearchParams({ city: target, place: place.id });
      const response = await fetch(`/api/culture-rating?${params}`, { signal: AbortSignal.timeout(8_000) });
      if (response.status === 204) return setRating("unavailable");
      if (response.status !== 200) throw new Error("Rating unavailable");
      setRating(await response.json());
    } catch {
      setRating("failed");
    }
  }

  return (
    <article className="culture-place">
      <div className="culture-place-main">
        <h3 lang="en">{place.name}</h3>
        <p lang="en">{place.area}</p>
      </div>
      <p lang="en">{place.expect}</p>
      {(rating === "unavailable" || rating === "failed") && <p role="status">{t("Rating unavailable here")}</p>}
      {rating && typeof rating === "object" && (
        <p className="culture-rating" role="status">
          <span>★ {new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(rating.rating)}/5 · {new Intl.NumberFormat(language).format(rating.count)}</span>
          <span translate="no">Google Maps</span>
        </p>
      )}
      {ratingsEnabled && (rating === null || rating === "loading" || rating === "failed") && (
        <button type="button" className="key" aria-busy={rating === "loading"} disabled={rating === "loading"}
          onClick={() => void loadRating()}>
          {t(rating === "loading" ? "Checking…" : rating === "failed" ? "Try again" : "Show Google rating")}
        </button>
      )}
      <div className="culture-place-links">
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
          {t("Map and reviews")}
          <HugeiconsIcon className="mirror" icon={ArrowRight01Icon} size={16} />
        </a>
        <a href={place.source} target="_blank" rel="noopener noreferrer">{t("About this place")}</a>
      </div>
    </article>
  );
}
