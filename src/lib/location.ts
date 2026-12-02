export interface MapCoordinates {
  lat: number;
  lng: number;
}

export interface PlaceSuggestion {
  placeId: string;
  displayName: string;
  lat: number;
  lng: number;
}

export const CITY_DEFAULT_COORDS: Record<string, MapCoordinates> = {
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Kochi: { lat: 9.9312, lng: 76.2673 },
  Mysuru: { lat: 12.2958, lng: 76.6394 },
  Madurai: { lat: 9.9252, lng: 78.1198 },
  Mangaluru: { lat: 12.9141, lng: 74.856 },
  Thiruvananthapuram: { lat: 8.5241, lng: 76.9366 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Delhi: { lat: 28.6139, lng: 77.209 },
};

export function getDefaultCityCoords(city?: string): MapCoordinates {
  if (city && CITY_DEFAULT_COORDS[city]) {
    return CITY_DEFAULT_COORDS[city];
  }
  return CITY_DEFAULT_COORDS.Bengaluru;
}

export function buildOsmEmbedUrl(lat: number, lng: number, delta = 0.008): string {
  const minLon = (lng - delta).toFixed(6);
  const minLat = (lat - delta).toFixed(6);
  const maxLon = (lng + delta).toFixed(6);
  const maxLat = (lat + delta).toFixed(6);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${lat.toFixed(6)}%2C${lng.toFixed(6)}`;
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export async function searchPlacesOnMap(
  query: string,
  cityHint?: string
): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const fullQuery =
    cityHint && cityHint !== "Other City" && !trimmed.toLowerCase().includes(cityHint.toLowerCase())
      ? `${trimmed}, ${cityHint}, India`
      : `${trimmed}, India`;

  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&limit=6&q=${encodeURIComponent(
    fullQuery
  )}`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as Array<{
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }>;

  return data.map((item) => ({
    placeId: String(item.place_id),
    displayName: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
  }));
}

export async function reverseGeocodeCoords(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = (await res.json()) as { display_name?: string };
      if (data.display_name) return data.display_name;
    }
  } catch {
    // Fallback to raw coordinates below
  }
  return `GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
}

export function getCurrentBrowserLocation(): Promise<{
  lat: number;
  lng: number;
  address: string;
}> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const address = await reverseGeocodeCoords(lat, lng);
        resolve({ lat, lng, address });
      },
      (err) => {
        reject(new Error(err.message || "Location permission was denied."));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}

const LOCATION_QUESTION_IDS = new Set([
  "pickup_address",
  "destination_address",
  "drop_address",
  "boarding_station",
  "destination_station",
  "hospital_name",
  "hospital_branch_ward",
  "service_address",
  "meeting_point",
]);

export function isLocationQuestion(q: { id: string; type: string; label: string }): boolean {
  if (q.type !== "text") return false;
  if (LOCATION_QUESTION_IDS.has(q.id)) return true;
  const text = `${q.id} ${q.label}`.toLowerCase();
  return (
    text.includes("pickup") ||
    text.includes("destination") ||
    text.includes("drop address") ||
    text.includes("meeting point") ||
    text.includes("exact address") ||
    text.includes("hospital location")
  );
}
