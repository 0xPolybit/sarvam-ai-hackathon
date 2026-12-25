import type { TargetData } from "./types.ts";
import { gu } from "./gu.ts";
import { ml } from "./ml.ts";
import { mr } from "./mr.ts";
import { or } from "./or.ts";
import { ta } from "./ta.ts";
import { te } from "./te.ts";
import { ur } from "./ur.ts";

export type { TargetData } from "./types.ts";

export const newTargets: Record<
  "mr" | "te" | "ta" | "gu" | "ur" | "or" | "ml",
  TargetData
> = { mr, te, ta, gu, ur, or, ml };
