import './globals.css';

export const metadata = {
  title: 'Dirty Hard MCP — Cara Curang Beresin Urusan Ribet di Indonesia',
  description:
    'Males antri subuh, males bolak-balik urus SIM, PT, paspor, atau cek lokasi? Cukup chat AI, MCP kami kirim orang beneran ke lapangan. Tinggal terima beres.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
