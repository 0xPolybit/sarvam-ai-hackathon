import { Detour } from "./Detour";

export const metadata = { title: "Page not found · Parley" };

export default function NotFound() {
  return <Detour title="Wrong turn">
    <p>There’s nothing at this address.</p>
    <a className="key primary" href="/">Back to Parley</a>
  </Detour>;
}
