import './globals.css';

export const metadata = {
  title: 'Dirty Hard MCP — AI yang mikir, orang lapangan yang turun',
  description:
    'MCP server untuk pekerjaan kasar & birokrasi lapangan di Indonesia: buat SIM, dirikan PT, Samsat, Imigrasi, Dukcapil, BPN, dan legalisir basah. AI tinggal panggil tool, orang beneran yang turun.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
