# Parley design guide

Open `/brand` in the running app to see all of this drawn with the real components. Values live in `brand/tokens.ts`. Change them there and both the brand sheet and the app follow.

## The idea

**Talk your way there.** Parley is a chatty auto ride: bright, quick and on your side. The learner is always going somewhere, so progress is a road, a finished lesson is a milestone stone, a phrase is a ticket and a fare is a meter.

## Rules

- **Pom** is the mascot, an auto seen from the front and named after the horn. Four moods: `happy` greets, `think` asks, `cheer` celebrates, `oops` follows a miss. One Pom per screen.
- **Logo** is Pom's face in a speech bubble. Place it on white, yellow or a city sky.
- **Yellow means go.** One yellow key per screen, plus the current stop and tab. On Learn it is the first-day card until the learner starts the day or finishes a lesson, then the docked lesson key. Green is progress and correct answers. Coral appears only after a miss.
- **Cities have their own world:** sky, ground and building colours change with the destination. Buttons and text colours do not.
- **Type is Baloo** in every script. Five sizes only: display, title, heading, body and label.
- **Keys** have a flat face on a 4px bottom edge and sink when pressed. No gradients or shadows.
- **Illustrations** are flat shapes with a rounded `outline` stroke.
- **Words** are short and spoken. Say "Try again", not "Incorrect answer". No all caps, no emoji.
- **Touch:** primary controls sit at the bottom, and touch targets are at least 44px high.
- **Motion** reacts to something the learner did. It all stops under reduced motion.

## Motion

Durations are `motion` in `brand/tokens.ts`. Curves are at the top of `app/style.css`.

| Moment | What moves |
| --- | --- |
| Change screen | Screens slide the way the learner is heading. Pom, the bottom sheet and the button dock carry over. The tab bar stays still and the active icon changes immediately. Name only one Pom per screen: a second one cancels the animation |
| Next step | The new question slides in from the right. The text field stays put so the keyboard does too |
| Right answer | It turns green and hops, the rest fade and Pom cheers for `confirm`, then the lesson moves on. Progress is saved before the pause |
| Wrong answer | The answer shakes and turns coral, and Pom looks worried |
| Build a phrase | The word flies from its key into the tray |
| Finish a stop | Pom drives along the road to the next stone |
| Fare changes | The meter counts to the new number |
| Reward | Pom lands, the title pops, the ticket prints, then the button appears |

Animate only position, scale, opacity and clipping. Keep anything that repeats under 300ms and save longer moments for rewards. Under reduced motion only the colour changes remain.

## Screens

| Screen | Structure |
| --- | --- |
| Onboarding | Logo and a one-line promise on the first screen, city sky with Pom, choices on a bottom sheet |
| Learn, Chapters | Illustrated chapter picker, active milestone road, a test after each three lessons and bottom tabs |
| First day | Moving city scene, five milestones in order, the next one on the docked key, conversations in a dialog |
| Photo practice | Example photos or a file, then what it says, phrases to try and a conversation in the same dialog |
| My phrases | Phrases to revisit, list of phrase tickets, bottom tabs |
| Lesson | Pom asks in a bubble, answer below, action and feedback docked at the bottom |
| Ride | Moving scene, driver's bubble, fare meter, replies |
| Reward | Pom, confetti, ticket or final fare |

The Urdu interface runs right to left. Arrows and progress bars mirror, while the drawn road and its milestones stay put.

## Moving to React Native

There is no native app yet. The web app is built so the screens can be rewritten part by part without redesigning them. Layout is mostly flex, with no drawn pseudo-elements. React Native has no CSS grid, so rewrite the grids as flex: most only stack or center their children, and the language, chapter and ticket grids become wrapping rows. The small ticket notches use radial gradients, so draw them with `react-native-svg`.

| Here | In React Native |
| --- | --- |
| `brand/tokens.ts`, `content/`, `lib/ride.ts`, `lib/learning.ts` | Copy unchanged |
| `lib/useParley.ts` (all state and rules) | Copy unchanged. It needs a synchronous `localStorage`, which `expo-sqlite/localStorage/install` provides |
| `Pom`, `Auto`, `City`, the road in `RoadMap` | Same paths through `react-native-svg`. Animate with Reanimated |
| `navigate()` in `app/motion.ts` | Native stack transitions, with Reanimated shared elements for Pom |
| Word flight, road drive, `Fare` | Reanimated shared values. `curve()` in `RoadMap` gives the same path |
| `.key` | `Pressable` with `borderBottomWidth` that changes while pressed |
| `.dock`, `nav` | Fixed footer `View` and a bottom tab navigator |
| `@hugeicons/react` | `@hugeicons/react-native`, with the same `core-free-icons` |
| Baloo from Fontsource | `@expo-google-fonts/baloo-2`, `baloo-da-2`, `baloo-tamma-2`, `baloo-bhai-2`, `baloo-bhaina-2`, `baloo-bhaijaan-2`, `baloo-chettan-2`, `baloo-tammudu-2`, `baloo-thambi-2` |

React Native has no font fallback list, so choose the font from the text's language using `font` in the tokens.
