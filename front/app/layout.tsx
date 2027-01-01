import "@fontsource-variable/inter";
import "./style.css";
export const metadata = {
  title: { default: "VenYou · Event workspace", template: "%s · VenYou" },
  applicationName: "VenYou",
  description:
    "Every venue starts with You. Discover live events, book tickets and host shows across Nepal.",
};
export default function Layout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
