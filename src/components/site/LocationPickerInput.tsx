import { useState } from "react";
import { MapPin, LocateFixed, Search, ExternalLink, Loader2, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  buildGoogleMapsPinUrl,
  buildOsmEmbedUrl,
  getCurrentBrowserLocation,
  getDefaultCityCoords,
  searchPlacesOnMap,
  type MapCoordinates,
  type PlaceSuggestion,
} from "@/lib/location";
import { cn } from "@/lib/utils";

interface LocationPickerInputProps {
  id?: string;
  value: string;
  onChange: (value: string, coords?: MapCoordinates) => void;
  placeholder?: string;
  cityHint?: string;
  className?: string;
  "aria-label"?: string;
}

export function LocationPickerInput({
  id,
  value,
  onChange,
  placeholder,
  cityHint,
  className,
  "aria-label": ariaLabel,
}: LocationPickerInputProps) {
  const [open, setOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const defaultCoords = getDefaultCityCoords(cityHint);
  const [searchQuery, setSearchQuery] = useState(value || "");
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [selectedCoords, setSelectedCoords] = useState<MapCoordinates>(defaultCoords);
  const [selectedAddress, setSelectedAddress] = useState(value || "");

  const handleUseGps = async () => {
    setGpsError(null);
    setGpsLoading(true);
    try {
      const loc = await getCurrentBrowserLocation();
      const coords = { lat: loc.lat, lng: loc.lng };
      setSelectedCoords(coords);
      setSelectedAddress(loc.address);
      setSearchQuery(loc.address);
      onChange(loc.address, coords);
    } catch (err: any) {
      setGpsError(err?.message || "Could not get current GPS location.");
    } finally {
      setGpsLoading(false);
    }
  };

  const handleSearch = async () => {
    setSearching(true);
    try {
      const results = await searchPlacesOnMap(searchQuery, cityHint);
      setSuggestions(results);
      if (results.length > 0) {
        setSelectedCoords({ lat: results[0].lat, lng: results[0].lng });
        setSelectedAddress(results[0].displayName);
      }
    } finally {
      setSearching(false);
    }
  };

  const handleOpenModal = () => {
    setSearchQuery(value || "");
    setSelectedAddress(value || "");
    setSuggestions([]);
    setGpsError(null);
    setOpen(true);
  };

  const handleConfirm = () => {
    const finalAddress = selectedAddress.trim() || searchQuery.trim();
    if (finalAddress) {
      onChange(finalAddress, selectedCoords);
    }
    setOpen(false);
  };

  return (
    <div className="space-y-1.5">
      <Input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={cn("h-11 rounded-xl text-xs sm:text-sm", className)}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleUseGps}
          disabled={gpsLoading}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-primary/60 hover:text-primary transition-colors disabled:opacity-60"
        >
          {gpsLoading ? <Loader2 className="size-3 animate-spin" /> : <LocateFixed className="size-3 text-primary" />}
          <span>{gpsLoading ? "Locating..." : "Use Current GPS"}</span>
        </button>

        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-1 rounded-lg border border-primary/30 bg-primary-soft/50 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary-soft transition-colors"
        >
          <MapPin className="size-3" />
          <span>Pick on Map</span>
        </button>

        {gpsError && <span className="text-[11px] text-destructive">{gpsError}</span>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="size-5 text-primary" /> Select Exact Location on Map
            </DialogTitle>
            <DialogDescription>
              Search a street, station, hospital, or landmark — or use your current GPS position to pin the exact address.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                placeholder={`Search address, station, hospital${cityHint ? ` in ${cityHint}` : ""}...`}
                className="flex-1"
              />
              <Button type="button" onClick={handleSearch} disabled={searching} variant="warm">
                {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4 mr-1.5" />}
                Search
              </Button>
              <Button type="button" onClick={handleUseGps} disabled={gpsLoading} variant="outline" title="Use Current GPS">
                {gpsLoading ? <Loader2 className="size-4 animate-spin" /> : <LocateFixed className="size-4" />}
              </Button>
            </div>

            {suggestions.length > 0 && (
              <div className="max-h-40 overflow-y-auto rounded-xl border border-border divide-y divide-border text-xs">
                {suggestions.map((s) => (
                  <button
                    key={s.placeId}
                    type="button"
                    onClick={() => {
                      setSelectedCoords({ lat: s.lat, lng: s.lng });
                      setSelectedAddress(s.displayName);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2 hover:bg-secondary/60 transition-colors flex items-start gap-2",
                      selectedAddress === s.displayName && "bg-primary-soft/40 font-semibold"
                    )}
                  >
                    <MapPin className="size-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{s.displayName}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="rounded-xl overflow-hidden border border-border bg-secondary/20">
              <iframe
                title="LifeSakhi Exact Location Map"
                src={buildOsmEmbedUrl(selectedCoords.lat, selectedCoords.lng)}
                className="w-full h-64 border-0"
                loading="lazy"
              />
              <div className="px-3 py-2 bg-secondary/40 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span className="truncate max-w-md">
                  <strong className="text-foreground">Pinned:</strong>{" "}
                  {selectedAddress || `${selectedCoords.lat.toFixed(5)}, ${selectedCoords.lng.toFixed(5)}`}
                </span>
                <a
                  href={buildGoogleMapsPinUrl(selectedCoords.lat, selectedCoords.lng)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary font-semibold hover:underline"
                >
                  Open in Google Maps <ExternalLink className="size-3" />
                </a>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="button" variant="warm" onClick={handleConfirm}>
                <Check className="size-4 mr-1.5" /> Confirm Exact Location
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
