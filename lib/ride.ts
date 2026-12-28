/** Rupees for a short city auto ride: the fare a driver opens with, and the least they accept. */
export const autoFare = { opening: 250, lowest: 170 };

export function respond(
  step: number,
  choice: number,
  fare: number,
  minimum: number,
) {
  if (step < 4) return { step: step + Number(choice === step), fare };
  if (choice === 5 || choice === -1) return { step: 6, fare };
  if (step === 4 && (choice === 4 || choice === 6))
    return {
      step: 5,
      fare: Math.max(minimum, fare - (choice === 4 ? 40 : 20)),
    };
  return { step, fare };
}
export function firstTries(missed: number[], walked: boolean, step: number) {
  const attempts = walked && step === 4 ? 4 : 5;
  return attempts - missed.filter((n) => n < attempts).length;
}
