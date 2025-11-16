import './globals.css';

export const metadata = {
  title: 'Graphique Paramétrable',
  description: 'Générez des graphiques personnalisés à partir de fonctions mathématiques.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
