import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Food Donation Management System",
  description: "A comprehensive platform to manage food donations, requests, and volunteer assignments",
  keywords: "food donation, charity, volunteer, food waste, community",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-gray-200 mt-12 py-6 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} Food Donation Management System. All rights reserved.
              </p>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span>Built with 💚 for the community</span>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
