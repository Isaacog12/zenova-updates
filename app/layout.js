export const metadata = {
  title: "Zenova Updates",
  description: "Official signed software update repository for Zenova OS."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{
        margin: 0, minHeight: "100vh", background: "#0b1020",
        color: "#eef2ff", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
      }}>
        {children}
      </body>
    </html>
  );
}
