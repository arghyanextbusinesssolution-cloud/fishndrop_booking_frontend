import type { Metadata } from "next";
import CreateEventLandingClient from "@/components/pages/CreateEventLandingClient";

const title = "Create Your Event & Sell Tickets | Tropica";
const description =
  "Host events at Tropica, an affiliated venue or your own location. Sell tickets or run free RSVPs, share your event link, check guests in with QR tickets and get paid through Stripe.";

// SEO for /create-event — the shareable organizer landing page (the page itself is a client component)
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.tropica.nyc/create-event/" },
  openGraph: {
    title,
    description,
    url: "https://www.tropica.nyc/create-event/",
    siteName: "Tropica",
    images: [{ url: "https://www.tropica.nyc/home/tropica-venue.jpg", alt: "Host your event with Tropica" }],
    locale: "en_US",
    type: "website"
  },
  twitter: { card: "summary_large_image", title, description }
};

export default function CreateEventPage() {
  return <CreateEventLandingClient />;
}
