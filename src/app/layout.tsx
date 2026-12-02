
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default:
      "Empowerix AI | AI Learning, Development & Business Solutions",
    template: "%s | Empowerix AI",
  },

  description:
    "Empowerix AI is an AI Learning Centre, AI Development Centre and AI Solution Provider based in Rahim Yar Khan, Pakistan. Learn artificial intelligence, build intelligent applications and transform your business.",

  applicationName: "Empowerix AI",

  keywords: [
    "Empowerix AI",
    "AI Learning Centre",
    "AI Development Centre",
    "AI Solution Provider",
    "Artificial Intelligence Pakistan",
    "AI Training Rahim Yar Khan",
    "AI Agents",
    "Generative AI",
    "Business Automation",
    "AI Chatbot Development",
    "AI Education Pakistan",
    "Prompt Engineering",
  ],

  authors: [
    {
      name: "Empowerix AI",
    },
  ],

  creator: "Empowerix AI",
  publisher: "Empowerix AI",

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "Empowerix AI | Learn. Build. Transform.",

    description:
      "Empowering individuals and businesses through AI education, intelligent development and innovative solutions.",

    siteName: "Empowerix AI",
    locale: "en_PK",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "Empowerix AI",
    description:
      "Learn AI. Build Intelligence. Transform the Future.",
  },

  category: "Technology and Education",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
