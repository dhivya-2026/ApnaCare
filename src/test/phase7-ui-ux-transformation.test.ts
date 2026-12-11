import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { VISITOR_JOURNEYS } from "@/components/site/VisitorIntentDiscovery";
import { LIFE_STAGES } from "@/data/lifesakhi";
import { getOperationalCities, getPlannedExpansionCities } from "@/data/cityAvailability";
import { ECOSYSTEM_APP_LIST, getAppUrl } from "@/lib/ecosystemApps";

describe("Phase 7 — Digital Presence UI/UX Transformation Verification", () => {
  const stylesCss = fs.readFileSync(path.resolve(__dirname, "../styles.css"), "utf-8");
  const layoutTsx = fs.readFileSync(path.resolve(__dirname, "../components/site/Layout.tsx"), "utf-8");
  const indexTsx = fs.readFileSync(path.resolve(__dirname, "../routes/index.tsx"), "utf-8");

  describe("1. Editorial Design System Tokens", () => {
    it("defines the complete LifeSakhi editorial colour palette in CSS variables", () => {
      expect(stylesCss).toContain("#742F43"); // Deep Wine
      expect(stylesCss).toContain("#E8A18D"); // Warm Coral
      expect(stylesCss).toContain("#F6EDE5"); // Warm Ivory
      expect(stylesCss).toContain("#D9A94D"); // Muted Gold
      expect(stylesCss).toContain("#344C42"); // Forest Green
      expect(stylesCss).toContain("#302B2B"); // Charcoal
    });

    it("uses at most two complementary font families and preserves reduced-motion & focus-visible accessibility", () => {
      expect(stylesCss).toContain('--font-display: "Fraunces", Georgia, serif;');
      expect(stylesCss).toContain('--font-sans: "Plus Jakarta Sans", system-ui, sans-serif;');
      expect(stylesCss).toContain(":focus-visible { outline: 2px solid var(--color-ring); outline-offset: 3px; }");
      expect(stylesCss).toContain("@media (prefers-reduced-motion: reduce)");
    });
  });

  describe("2. Header & Navigation Architecture", () => {
    it("includes required top-level navigation items and Request Assistance + Sign In actions", () => {
      expect(layoutTsx).toContain('label: "Home"');
      expect(layoutTsx).toContain('label: "About Us"');
      expect(layoutTsx).toContain('label: "Life Stages"');
      expect(layoutTsx).toContain('label: "Offerings"');
      expect(layoutTsx).toContain('label: "Who We Serve"');
      expect(layoutTsx).toContain('label: "Saha"');
      expect(layoutTsx).toContain('label: "More"');
      expect(layoutTsx).toContain("Request Assistance");
      expect(layoutTsx).toContain("Sign In");
    });
  });

  describe("3. Homepage Editorial Positioning & Interactive Journeys", () => {
    it("renders the required editorial hero headline, supporting copy, and primary CTAs", () => {
      expect(indexTsx).toContain("Every stage of life deserves support, dignity and opportunity.");
      expect(indexTsx).toContain(
        "LifeSakhi brings together care, assistance, opportunities and technology to support women, children and families through every stage of life."
      );
      expect(indexTsx).toContain("Explore LifeSakhi");
      expect(indexTsx).toContain("Request Assistance");
    });

    it("provides the 5 interactive visitor journeys under How can LifeSakhi help you today?", () => {
      expect(VISITOR_JOURNEYS).toHaveLength(5);
      const titles = VISITOR_JOURNEYS.map((j) => j.title);
      expect(titles).toContain("I need support for my family.");
      expect(titles).toContain("I want to explore opportunities.");
      expect(titles).toContain("I want to collaborate.");
      expect(titles).toContain("I want to become a Saha.");
      expect(titles).toContain("I want to know about LifeSakhi.");
    });

    it("retains 6 life stages across a lifelong continuum with Prev/Next navigation", () => {
      expect(LIFE_STAGES).toHaveLength(6);
      expect(indexTsx).toContain("LifeSakhi – A journey through every stage.");
      const stagesComponent = fs.readFileSync(
        path.resolve(__dirname, "../components/site/LifeStagesJourney.tsx"),
        "utf-8"
      );
      expect(stagesComponent).toContain("Previous life stage");
      expect(stagesComponent).toContain("Next life stage");
    });
  });

  describe("4. South India Coverage & Connected Four-App Ecosystem", () => {
    it("represents the 4 active South Indian hubs and separates planned expansion cities", () => {
      const operational = getOperationalCities().map((c) => c.name);
      expect(operational).toEqual(["Bengaluru", "Chennai", "Hyderabad", "Coimbatore"]);
      const planned = getPlannedExpansionCities();
      expect(planned.length).toBeGreaterThanOrEqual(3);
    });

    it("connects the digital presence to all four standalone applications via canonical URLs without exposing internal backend architecture terms", () => {
      expect(ECOSYSTEM_APP_LIST).toHaveLength(4);
      expect(getAppUrl("customer", "/dashboard")).toBe("https://lifesakhi-customer.vercel.app/dashboard");
      expect(getAppUrl("saha", "/login")).toBe("https://lifesakhi-saha.vercel.app/login");
      expect(getAppUrl("partner", "/login")).toBe("https://lifesakhi-partner.vercel.app/login");
      expect(getAppUrl("admin", "/login")).toBe("https://lifesakhi-admin.vercel.app/login");

      const ecosystemSection = fs.readFileSync(
        path.resolve(__dirname, "../components/site/ConnectedEcosystemSection.tsx"),
        "utf-8"
      );
      expect(ecosystemSection).not.toMatch(/supabase/i);
      expect(ecosystemSection).not.toMatch(/digital presence/i);
      expect(ecosystemSection).not.toMatch(/central discovery gateway/i);
    });
  });
});
