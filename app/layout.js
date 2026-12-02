import { Inter, Playfair_Display } from 'next/font/google';
import Navbar from '@/components/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata = {
  title: 'Kitaab Ghar | Premium Second-hand Books',
  description: 'Buy, sell and exchange second-hand textbooks with students across Pakistan.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <Navbar />
        <main>{children}</main>
        <footer className="footer">
          <div className="container row-between">
            <div>
              <strong>Kitaab Ghar</strong>
              <p style={{ margin: '6px 0 0' }}>Padhna aasan, kitaab ka sahi istemal.</p>
            </div>
            <p style={{ margin: 0 }}>© {new Date().getFullYear()} Kitaab Ghar. All rights reserved.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
