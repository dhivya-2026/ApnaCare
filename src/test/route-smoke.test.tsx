import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { routeTree } from "../routeTree.gen";

const origFetch = globalThis.fetch;
beforeAll(() => {
  globalThis.fetch = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ ok: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  ) as unknown as typeof fetch;
});
afterAll(() => {
  globalThis.fetch = origFetch;
});

const ROUTES = [
  "/",
  "/booking",
  "/booking?service=elderly-care",
  "/booking?domain=technology",
  "/contact",
  "/about",
  "/services",
  "/services/elderly-care",
  "/services/hospital-attendants",
  "/services/nursing-services",
  "/services/post-natal-care",
  "/services/travel-assistance",
  "/services/airport-pickup",
  "/services/railway-assistance",
  "/services/home-personal-care",
  "/services/women-drivers",
  "/services/pickup",
  "/offerings",
  "/offerings/assisted-living-technology",
  "/login",
  "/login/user",
  "/login/attendant",
  "/login/admin",
  "/login/partner",
  "/attendant-login",
  "/become-an-attendant",
  "/ecosystem-partners",
  "/cities",
  "/cities/bengaluru",
  "/faq",
  "/get-involved",
  "/knowledge-hub",
  "/life-stages",
  "/pillars",
  "/safety",
  "/safety-guidelines",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/solutions/community-initiatives",
  "/solutions/families-elderly",
  "/solutions/post-hospitalization",
  "/solutions/new-mothers",
  "/solutions/women-commuters",
  "/solutions/women-caregivers",
];

describe("Route smoke render", () => {
  for (const path of ROUTES) {
    it(`renders ${path} without ErrorComponent`, async () => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      const history = createMemoryHistory({ initialEntries: [path] });
      const router = createRouter({
        routeTree,
        history,
        context: { queryClient },
      });
      await router.load();
      const { container } = render(<RouterProvider router={router} />);
      await waitFor(() => {
        expect(container.textContent).not.toContain("This page didn't load");
        expect(container.textContent).not.toContain("Page not found");
      });
    });
  }
});
