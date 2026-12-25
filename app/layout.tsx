import { cssVariables } from "../brand/tokens";
import "./style.css";

export const metadata = {
  title: "Parley: talk your way there",
  description: "Practise Kannada, Hindi or Bengali for your next ride.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={cssVariables}>
      <body>{children}</body>
    </html>
  );
}
