import Script from "next/script";

export const GTM_ID = "GTM-WC2VCMX6";

/** Google Tag Manager container, loaded on every store page after the page becomes interactive. */
export function GoogleTagManager() {
  return (
    <>
      <Script id="gtm-loader" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
      <Script id="gtm-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
    </>
  );
}
