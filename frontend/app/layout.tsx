import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { StoreChromeWrapper } from "@/components/StoreChromeWrapper";

export const metadata = {
  icons: { icon: "/images/brand-intro/shiv-samarth.svg" },
  title: "Shiv Samarth Hapus | Authentic Devgad Hapus",
  description: "Discover mangoes, farm stories and Konkan heritage with Shiv Samarth Hapus."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){
          try {
            if(location.pathname !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("shiv-brand-intro-v1")) return;
            var root=document.documentElement;
            root.dataset.brandIntro="boot";
            setTimeout(function(){if(root.dataset.brandIntro==="boot")root.dataset.brandIntro="expired"},2500);
          } catch(e) {}
        })()` }} />
      </head>
      <body>
        <StoreProvider>
          <StoreChromeWrapper>{children}</StoreChromeWrapper>
        </StoreProvider>
      </body>
    </html>
  );
}
