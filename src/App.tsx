import { useEffect, useState } from "react";
import ContactBand from "./components/ContactBand";
import Footer from "./components/Footer";
import FAQSection from "./components/FAQSection";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Listings from "./components/Listings";
import MobileBar from "./components/MobileBar";
import WhyUs from "./components/WhyUs";
import type { City } from "./data";

function cityFromUrl(): City {
  return new URLSearchParams(window.location.search).get("city") === "lagos" ? "lagos" : "abuja";
}

export default function App() {
  const [city, setCityState] = useState<City>(cityFromUrl);

  const setCity = (nextCity: City) => {
    setCityState(nextCity);
    const url = new URL(window.location.href);
    if (nextCity === "lagos") url.searchParams.set("city", "lagos");
    else url.searchParams.delete("city");
    window.history.pushState({}, "", url);
  };

  useEffect(() => {
    const syncFromUrl = () => setCityState(cityFromUrl());
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    const cityLabel = city === "abuja" ? "Abuja" : "Lagos";
    const title = `${cityLabel} Shortlets & Apartments | Abujashortlets`;
    const description = `Browse verified shortlet apartments in ${cityLabel}. Compare locations, amenities and nightly rates in Nigerian naira, then book directly with your host on WhatsApp.`;
    document.title = title;

    const setMeta = (selector: string, attribute: "name" | "property", key: string, content: string) => {
      let meta = document.querySelector<HTMLMetaElement>(selector);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attribute, key);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    const canonicalUrl = new URL(window.location.href);
    canonicalUrl.search = city === "lagos" ? "?city=lagos" : "";
    canonicalUrl.hash = "";
    canonical.href = canonicalUrl.toString();
    setMeta('meta[property="og:url"]', "property", "og:url", canonical.href);
  }, [city]);

  return (
    <div className="min-h-screen bg-cream pb-16 lg:pb-0">
      <a
        href="#listings"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to listings
      </a>
      <Header city={city} onCityChange={setCity} />
      <main>
        <Hero city={city === "abuja" ? "Abuja" : "Lagos"} />
        <Listings city={city} />
        <WhyUs />
        <FAQSection />
        <ContactBand />
      </main>
      <Footer />
      <MobileBar city={city} />
    </div>
  );
}