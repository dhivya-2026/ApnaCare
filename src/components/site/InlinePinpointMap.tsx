import { useEffect, useRef, useState } from "react";
import { MapPin, LocateFixed, Search, Loader2, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  buildGoogleMapsPinUrl,
  getCurrentBrowserLocation,
  getDefaultCityCoords,
  reverseGeocodeCoords,
  searchPlacesOnMap,
  type MapCoordinates,
  type PlaceSuggestion,
} from "@/lib/location";
import { cn } from "@/lib/utils";

export interface MapPinItem {
  id: string;
  label: string;
  color: "emerald" | "terracotta";
  coords?: MapCoordinates;
  address?: string;
}

interface InlinePinpointMapProps {
  pins: MapPinItem[];
  activePinId: string;
  onSelectPinTarget?: (id: string) => void;
  onPinLocation: (pinId: string, address: string, coords: MapCoordinates) => void;
  cityHint?: string;
  heightClassName?: string;
}

export function InlinePinpointMap({
  pins,
  activePinId,
  onSelectPinTarget,
  onPinLocation,
  cityHint,
  heightClassName = "h-64 sm:h-72",
}: InlinePinpointMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const leafletRef = useRef<any>(null);
  const activePinRef = useRef(activePinId);
  activePinRef.current = activePinId;

  const onPinLocationRef = useRef(onPinLocation);
  onPinLocationRef.current = onPinLocation;

  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [resolvingPin, setResolvingPin] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const activePin = pins.find((p) => p.id === activePinId) || pins[0];
  const initialCenter = activePin?.coords || getDefaultCityCoords(cityHint);

  // Initialize Leaflet only in browser
  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!mapContainerRef.current || mapInstanceRef.current) return;
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;
      const map = L.map(mapContainerRef.current, {
        center: [initialCenter.lat, initialCenter.lng],
        zoom: 13,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      map.on("click", async (e: any) => {
        const lat = e.latlng.lat as number;
        const lng = e.latlng.lng as number;
        const targetId = activePinRef.current;
        setResolvingPin(true);
        setStatusNote(null);
        try {
          const address = await reverseGeocodeCoords(lat, lng);
          onPinLocationRef.current(targetId, address, { lat, lng });
        } finally {
          setResolvingPin(false);
        }
      });

      mapInstanceRef.current = map;
      // Ensure tiles render cleanly inside dynamic sections
      setTimeout(() => map.invalidateSize(), 150);
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersRef.current = {};
    };
  }, []);

  // Sync markers whenever pins or coordinates change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;

    const currentIds = new Set(pins.map((p) => p.id));
    for (const existingId of Object.keys(markersRef.current)) {
      if (!currentIds.has(existingId)) {
        markersRef.current[existingId].remove();
        delete markersRef.current[existingId];
      }
    }

    for (const pin of pins) {
      if (!pin.coords) continue;
      const bg = pin.color === "terracotta" ? "#c2410c" : "#047857";
      const icon = L.divIcon({
        className: "lifesakhi-map-pin",
        html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
          <div style="background:${bg};color:#fff;font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.28);border:1.5px solid #fff;">${pin.label}</div>
          <div style="width:12px;height:12px;border-radius:999px;background:${bg};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);margin-top:2px;"></div>
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      if (markersRef.current[pin.id]) {
        markersRef.current[pin.id].setLatLng([pin.coords.lat, pin.coords.lng]);
        markersRef.current[pin.id].setIcon(icon);
      } else {
        markersRef.current[pin.id] = L.marker([pin.coords.lat, pin.coords.lng], { icon }).addTo(map);
      }
    }
  }, [pins]);

  // Pan map when cityHint changes and no pin is placed yet
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (!activePin?.coords) {
      const c = getDefaultCityCoords(cityHint);
      map.setView([c.lat, c.lng], 12);
    }
  }, [cityHint]);

  const panToCoords = (coords: MapCoordinates, zoom = 16) => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([coords.lat, coords.lng], zoom, { animate: true });
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setStatusNote(null);
    try {
      const results = await searchPlacesOnMap(searchQuery, cityHint);
      setSuggestions(results);
      if (results.length === 0) {
        setStatusNote("No matching places found. Try clicking directly on the map.");
      }
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSuggestion = (s: PlaceSuggestion) => {
    const coords = { lat: s.lat, lng: s.lng };
    onPinLocation(activePinId, s.displayName, coords);
    panToCoords(coords, 16);
    setSuggestions([]);
    setSearchQuery(s.displayName);
  };

  const handleUseGps = async () => {
    setGpsLoading(true);
    setStatusNote(null);
    try {
      const loc = await getCurrentBrowserLocation();
      const coords = { lat: loc.lat, lng: loc.lng };
      onPinLocation(activePinId, loc.address, coords);
      panToCoords(coords, 16);
    } catch (err: any) {
      setStatusNote(err?.message || "Could not get GPS location.");
    } finally {
      setGpsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-3 sm:p-4 space-y-3">
      {/* Header & Pin Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <MapPin className="size-4 text-primary" />
          <span>Click anywhere on the map to pinpoint {activePin?.label || "location"}</span>
          {resolvingPin && <Loader2 className="size-3.5 animate-spin text-primary" />}
        </div>

        {pins.length > 1 && onSelectPinTarget && (
          <div className="flex items-center gap-1.5">
            {pins.map((pin) => {
              const active = pin.id === activePinId;
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => onSelectPinTarget(pin.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold border transition-all",
                    active
                      ? pin.color === "terracotta"
                        ? "bg-[#c2410c] text-white border-[#c2410c]"
                        : "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:border-primary/50"
                  )}
                >
                  Pin {pin.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Search + GPS Bar */}
      <div className="flex flex-wrap gap-2">
        <div className="flex-1 min-w-[200px] flex gap-1.5">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder={`Search station, hospital, landmark${cityHint ? ` in ${cityHint}` : ""}...`}
            className="h-9 text-xs rounded-xl"
          />
          <Button type="button" size="sm" variant="warm" onClick={handleSearch} disabled={searching} className="h-9 rounded-xl px-3 text-xs">
            {searching ? <Loader2 className="size-3.5 animate-spin" /> : <Search className="size-3.5 mr-1" />}
            Find
          </Button>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleUseGps}
          disabled={gpsLoading}
          className="h-9 rounded-xl text-xs"
        >
          {gpsLoading ? <Loader2 className="size-3.5 animate-spin mr-1" /> : <LocateFixed className="size-3.5 mr-1 text-primary" />}
          Use My GPS
        </Button>
      </div>

      {/* Search Results Dropdown */}
      {suggestions.length > 0 && (
        <div className="max-h-36 overflow-y-auto rounded-xl border border-border divide-y divide-border text-xs bg-background">
          {suggestions.map((s) => (
            <button
              key={s.placeId}
              type="button"
              onClick={() => handleSelectSuggestion(s)}
              className="w-full text-left px-3 py-2 hover:bg-secondary/60 flex items-start gap-2"
            >
              <MapPin className="size-3.5 text-primary shrink-0 mt-0.5" />
              <span>{s.displayName}</span>
            </button>
          ))}
        </div>
      )}

      {statusNote && <p className="text-[11px] text-amber-700">{statusNote}</p>}

      {/* Interactive Leaflet Map Canvas */}
      <div
        ref={mapContainerRef}
        className={cn("w-full rounded-xl overflow-hidden border border-border z-0", heightClassName)}
      />

      {/* Coordinate Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="truncate max-w-lg">
          {activePin?.coords
            ? `${activePin.label} pinned at ${activePin.coords.lat.toFixed(5)}, ${activePin.coords.lng.toFixed(5)}`
            : `Tip: Click on the map or search above to pin exact ${activePin?.label || "location"}.`}
        </span>
        {activePin?.coords && (
          <a
            href={buildGoogleMapsPinUrl(activePin.coords.lat, activePin.coords.lng)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary font-semibold hover:underline"
          >
            Verify in Google Maps <ExternalLink className="size-3" />
          </a>
        )}
      </div>
    </div>
  );
}
