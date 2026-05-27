import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useListProfiles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Cloud, Sun, CloudRain, Wind, Droplets, Thermometer, MapPin, Navigation, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

// Fix Leaflet default icon paths broken by bundlers
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const CITY_COORDS: Record<string, [number, number]> = {
  nairobi: [-1.2921, 36.8219],
  lagos: [6.5244, 3.3792],
  accra: [5.6037, -0.1870],
  cairo: [30.0444, 31.2357],
  johannesburg: [-26.2041, 28.0473],
  dakar: [14.7167, -17.4677],
  kampala: [0.3476, 32.5825],
  addis: [9.145, 40.4897],
};

function getCityCoords(city: string): [number, number] {
  const key = city.toLowerCase();
  for (const [k, v] of Object.entries(CITY_COORDS)) {
    if (key.includes(k)) return v;
  }
  return [-1.2921, 36.8219]; // default Nairobi
}

// WMO weather code interpretations
function weatherLabel(code: number): { label: string; icon: React.ReactNode } {
  if (code === 0) return { label: "Clear sky", icon: <Sun size={20} className="text-yellow-400" /> };
  if (code <= 3) return { label: "Partly cloudy", icon: <Cloud size={20} className="text-gray-400" /> };
  if (code <= 48) return { label: "Foggy", icon: <Cloud size={20} className="text-gray-400" /> };
  if (code <= 67) return { label: "Rainy", icon: <CloudRain size={20} className="text-blue-400" /> };
  if (code <= 77) return { label: "Snowy", icon: <Cloud size={20} className="text-blue-200" /> };
  if (code <= 82) return { label: "Showers", icon: <CloudRain size={20} className="text-blue-500" /> };
  return { label: "Thunderstorm", icon: <CloudRain size={20} className="text-purple-500" /> };
}

interface WeatherData {
  temperature: number;
  windspeed: number;
  humidity: number;
  weathercode: number;
  city: string;
  lat: number;
  lon: number;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 11, { animate: true });
  }, [center, map]);
  return null;
}

// Custom profile marker icon
function profileIcon(photoUrl: string) {
  return L.divIcon({
    html: `<div style="width:40px;height:40px;border-radius:50%;border:3px solid #ff4400;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.3)"><img src="${photoUrl}" style="width:100%;height:100%;object-fit:cover;" /></div>`,
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
}

// User location marker
const userIcon = L.divIcon({
  html: `<div style="width:16px;height:16px;border-radius:50%;background:#ff4400;border:3px solid white;box-shadow:0 0 0 3px rgba(255,68,0,0.3)"></div>`,
  className: "",
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function Explore() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-1.2921, 36.8219]);
  const [locating, setLocating] = useState(false);

  const { data: profiles } = useListProfiles({ limit: 20 });

  const fetchWeather = async (lat: number, lon: number, cityName?: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m&timezone=auto`
      );
      const data = await res.json();
      const humidity = data.hourly?.relativehumidity_2m?.[0] ?? 0;
      setWeather({
        temperature: Math.round(data.current_weather.temperature),
        windspeed: Math.round(data.current_weather.windspeed),
        humidity,
        weathercode: data.current_weather.weathercode,
        city: cityName || "Your location",
        lat,
        lon,
      });
    } catch {
      setWeatherError("Could not load weather data");
    } finally {
      setWeatherLoading(false);
    }
  };

  // Default: load weather for Nairobi on mount
  useEffect(() => {
    fetchWeather(-1.2921, 36.8219, "Nairobi");
  }, []);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      setWeatherError("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords([latitude, longitude]);
        setMapCenter([latitude, longitude]);
        fetchWeather(latitude, longitude, "Your location");
        setLocating(false);
      },
      () => {
        setWeatherError("Location access denied. Showing Nairobi.");
        setLocating(false);
      }
    );
  };

  const handleCityClick = (city: string) => {
    const coords = getCityCoords(city);
    setMapCenter(coords);
    fetchWeather(coords[0], coords[1], city);
  };

  const hotCities = ["Nairobi", "Lagos", "Accra", "Kampala"];
  const { label: wLabel, icon: wIcon } = weather ? weatherLabel(weather.weathercode) : { label: "", icon: null };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-border bg-card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Explore</h1>
            <p className="text-sm text-muted-foreground mt-0.5">See where people are and what the vibe is</p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="rounded-full gap-2"
            onClick={handleLocate}
            disabled={locating}
          >
            <Navigation size={14} className="text-primary" />
            {locating ? "Locating..." : "Use my location"}
          </Button>
        </div>

        {/* Quick city switcher */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {hotCities.map(city => (
            <button
              key={city}
              onClick={() => handleCityClick(city)}
              className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-full border border-border bg-muted hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors font-medium"
            >
              <MapPin size={11} />
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative flex flex-col md:flex-row overflow-hidden">
        {/* Map */}
        <div className="flex-1 min-h-[300px]">
          <MapContainer
            center={mapCenter}
            zoom={11}
            className="w-full h-full"
            style={{ minHeight: 300 }}
            zoomControl={true}
          >
            <RecenterMap center={mapCenter} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* User location marker */}
            {userCoords && (
              <Marker position={userCoords} icon={userIcon}>
                <Popup>
                  <div className="text-sm font-medium">You are here</div>
                </Popup>
              </Marker>
            )}

            {/* Profile markers */}
            {profiles?.map(profile => {
              const coords = getCityCoords(profile.city);
              const jitter: [number, number] = [
                coords[0] + (Math.sin(profile.id * 7) * 0.04),
                coords[1] + (Math.cos(profile.id * 13) * 0.04),
              ];
              return (
                <Marker key={profile.id} position={jitter} icon={profileIcon(profile.photoUrl)}>
                  <Popup>
                    <div className="flex flex-col gap-1 min-w-[140px]">
                      <div className="flex items-center gap-2">
                        <img src={profile.photoUrl} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <div className="font-semibold text-sm">{profile.name}</div>
                          <div className="text-xs text-gray-500">{profile.age} · {profile.city}</div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">{profile.mood}</div>
                      <a
                        href={`/profile/${profile.id}`}
                        className="text-xs text-orange-500 font-medium mt-1 hover:underline"
                      >
                        View profile →
                      </a>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Weather Panel */}
        <div className="md:w-80 md:overflow-y-auto bg-card border-t md:border-t-0 md:border-l border-border">
          <div className="p-4 md:p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-base font-display font-semibold text-foreground">Weather</span>
              {weather && (
                <Badge variant="outline" className="text-xs rounded-full">
                  <MapPin size={10} className="mr-1" />
                  {weather.city}
                </Badge>
              )}
            </div>

            {weatherLoading && (
              <div className="space-y-3">
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            )}

            {weatherError && !weatherLoading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted rounded-2xl p-4">
                <AlertCircle size={16} className="text-destructive shrink-0" />
                {weatherError}
              </div>
            )}

            {weather && !weatherLoading && (
              <>
                {/* Main temp card */}
                <div className="rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-border p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>{wIcon}</div>
                    <span className="text-xs text-muted-foreground font-medium">{wLabel}</span>
                  </div>
                  <div className="flex items-end gap-1">
                    <span className="text-5xl font-display font-bold text-foreground">{weather.temperature}</span>
                    <span className="text-2xl text-muted-foreground mb-1">°C</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{weather.city}</p>
                </div>

                {/* Detail rows */}
                <div className="space-y-2">
                  <WeatherRow icon={<Wind size={16} className="text-blue-400" />} label="Wind" value={`${weather.windspeed} km/h`} />
                  <WeatherRow icon={<Droplets size={16} className="text-cyan-400" />} label="Humidity" value={`${weather.humidity}%`} />
                  <WeatherRow icon={<Thermometer size={16} className="text-orange-400" />} label="Feels like" value={`${weather.temperature - 2}°C`} />
                </div>

                {/* Vibe message */}
                <div className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground leading-relaxed">
                  {weather.temperature >= 28
                    ? "Hot day in the city — perfect for rooftop plans and cold drinks."
                    : weather.temperature >= 22
                    ? "Beautiful weather. Good time to get out and meet someone new."
                    : weather.temperature >= 16
                    ? "Cool and breezy — great for a walk or a coffee date."
                    : "Cosy weather. Stay in or find somewhere warm together."}
                </div>
              </>
            )}

            {/* Profiles nearby */}
            {profiles && profiles.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-3">People in this area</h3>
                <div className="space-y-2">
                  {profiles.slice(0, 4).map(profile => (
                    <Link key={profile.id} href={`/profile/${profile.id}`}>
                      <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted transition-colors cursor-pointer">
                        <img
                          src={profile.photoUrl}
                          alt={profile.name}
                          className="w-9 h-9 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-foreground truncate">{profile.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{profile.city} · {profile.mood}</div>
                        </div>
                        {profile.isOnline && (
                          <span className="w-2 h-2 rounded-full bg-green-500 shrink-0 ml-auto" />
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WeatherRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-muted">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  );
}
