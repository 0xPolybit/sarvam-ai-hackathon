// Plain values only, so React Native can import this file unchanged.
export const color = {
  ink: "#1c1c1c",
  muted: "#5f5f5f",
  line: "#e4e4e4",
  soft: "#f4f4f4",
  surface: "#ffffff",
  yellow: "#ffc42e",
  yellowEdge: "#d68f00",
  yellowSoft: "#fff0c2",
  green: "#0a7a5a",
  greenEdge: "#075944",
  greenSoft: "#d9f5e6",
  coral: "#b93a1c",
  coralEdge: "#e98f77",
  coralSoft: "#ffebe2",
  outline: "#173934",
  road: "#4b5557",
} as const;

export const world = {
  kn: { sky: "#c9eef0", ground: "#c4e8bd", blocks: "#9bd0c8" },
  hi: { sky: "#d9e4ff", ground: "#dbe7b4", blocks: "#aac3ea" },
  bn: { sky: "#ffe0bd", ground: "#f9dc95", blocks: "#efb48f" },
  mr: { sky: "#d7f0e4", ground: "#cfe7bd", blocks: "#9bcdb0" },
  te: { sky: "#f3e3c4", ground: "#dfe3ad", blocks: "#e5b992" },
  ta: { sky: "#ffe1c9", ground: "#e2e8b5", blocks: "#e8b58e" },
  gu: { sky: "#e8e2ff", ground: "#d9e7b8", blocks: "#c5b6ea" },
  ur: { sky: "#e6ecdf", ground: "#dce6c2", blocks: "#b7c9a8" },
  or: { sky: "#ffe8c8", ground: "#d7e7b9", blocks: "#eeb898" },
  ml: { sky: "#d4f1e8", ground: "#cce8c4", blocks: "#9fd5c0" },
} as const;

// One Baloo cut per script. React Native has no font fallback list: pick by language.
export const font = {
  en: "Baloo 2 Variable",
  hi: "Baloo 2 Variable",
  bn: "Baloo Da 2 Variable",
  kn: "Baloo Tamma 2 Variable",
  mr: "Baloo 2 Variable",
  gu: "Baloo Bhai 2 Variable",
  or: "Baloo Bhaina 2 Variable",
  ur: "Baloo Bhaijaan 2 Variable",
  ml: "Baloo Chettan 2 Variable",
  te: "Baloo Tammudu 2 Variable",
  ta: "Baloo Thambi 2 Variable",
} as const;

// [size, line height, weight]
export const type = {
  display: [34, 38, 800],
  title: [26, 32, 700],
  heading: [21, 27, 700],
  body: [17, 24, 500],
  label: [15, 20, 600],
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 12, md: 18, lg: 28, full: 999 } as const;
export const edge = 4; // depth of a pressable's bottom edge
export const motion = {
  press: 120,
  screen: 280,
  confirm: 420, // how long a right answer stays green before the next step
  drive: 900, // Pom, per stop
  celebrate: 1100,
} as const; // ms

const flat = (prefix: string, values: Record<string, string>) =>
  Object.entries(values).map(([name, value]) => [`--${prefix}${name}`, value]);

/** The same tokens as CSS variables for the web app. */
export const cssVariables = Object.fromEntries([
  ...flat("", color),
  ...Object.entries(space).map(([k, v]) => [`--space-${k}`, v + "px"]),
  ...Object.entries(radius).map(([k, v]) => [`--radius-${k}`, v + "px"]),
  ...Object.entries(type).map(([k, [size, line, weight]]) => [
    `--type-${k}`,
    `${weight} ${size}px/${line}px var(--font)`,
  ]),
  ["--font", [...new Set(Object.values(font))].map((f) => `"${f}"`).join() + ", sans-serif"],
  ["--edge", edge + "px"],
  ...Object.entries(motion).map(([k, v]) => [`--motion-${k}`, v + "ms"]),
]);

export const worldVariables = (city: keyof typeof world) =>
  Object.fromEntries(flat("", world[city]));
