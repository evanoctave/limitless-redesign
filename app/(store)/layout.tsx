import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <CartProvider>
      <a href="#MainContent" className="skip-to-content">
        Skip to content
      </a>
      <Header />
      <main id="MainContent">{children}</main>
      <Footer />
      <CartDrawer />
    </CartProvider>
  );
}
