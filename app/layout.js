import './globals.css';

export const metadata = {
  title: 'Dirty Hard MCP — AI yang mikir, orang lapangan yang turun',
  description:
    'MCP server untuk pekerjaan kasar & lapangan di Indonesia: buat SIM, dirikan PT, urus paspor, inspeksi mobil/rumah, jasa antri, belanja pasar grosir, hingga follow-up vendor. AI tinggal panggil tool, orang beneran yang turun.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
