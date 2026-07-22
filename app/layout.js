import './globals.css';

export const metadata = {
  title: 'TechPulse — Tech news, all in one feed',
  description:
    'A personal dashboard aggregating tech news, videos, repos, and posts from the last 7 days.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-base text-ink-primary font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
