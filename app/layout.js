import './globals.css'

export const metadata = {
  title: 'Nafasya Store',
  description: 'Rak sepatu, mesin rumput, kaos desain kreatif'
}

export const viewport = {
  themeColor: '#2B1640'
}

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
