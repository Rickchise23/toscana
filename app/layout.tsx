import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Toscana Desert Ridge | Luxury Vacation Rentals in Phoenix, AZ',
  description: 'Book direct and save 15%. Luxury furnished condos at Toscana of Desert Ridge. 3 resort pools, guard-gated, walk to 50+ restaurants at High Street and Desert Ridge Marketplace. From $109/night.',
  keywords: 'Desert Ridge vacation rental, Phoenix AZ condo rental, Toscana Desert Ridge, book direct Airbnb alternative, North Phoenix short term rental, Desert Ridge Marketplace, High Street Phoenix',
  openGraph: {
    title: 'Toscana Desert Ridge | Your Private Resort in the Heart of Phoenix',
    description: 'Three heated pools. Fire pits under the stars. 50+ restaurants you can walk to. Guard-gated luxury condos. Book direct and save 15%.',
    url: 'https://toscanadesertridgerentals.com',
    siteName: 'Toscana Desert Ridge Vacation Rentals',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Toscana Desert Ridge | Luxury Vacation Rentals',
    description: 'Book direct. Save 15%. Resort pools, walkable dining, guard-gated luxury. From $109/night.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
