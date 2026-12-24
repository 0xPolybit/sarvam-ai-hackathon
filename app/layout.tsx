import "./style.css";

export const metadata = {
  title: "Parley · City conversations",
  description: "Practise Kannada, Hindi or Bengali for your next ride.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
