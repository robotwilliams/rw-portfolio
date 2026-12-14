// Each name is also the name of its icon, and of its moving art if it has any
export const WEATHER_LABELS = {
  sunny: "Sunny",
  clear: "Clear",
  cloudy: "Cloudy",
  fog: "Foggy",
  rain: "Rainy",
  sleet: "Sleet",
  snow: "Snowy",
  hail: "Hail",
  cold: "Cold",
} as const;

export type WeatherKind = keyof typeof WEATHER_LABELS;

export interface Weather {
  kind: WeatherKind;
  /** Ready to show, like 47°F. */
  temperature: string;
  /** The nearest city, like Seattle, WA. Empty when it is not known. */
  place: string;
}

// Turns a WMO weather code into one of the kinds the desktop can draw
export function getWeatherKind(code: number, celsius: number, isDay = true): WeatherKind {
  if (code >= 96) return "hail";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([56, 57, 66, 67].includes(code)) return "sleet";
  if (code >= 51) return "rain"; // Drizzle, showers and thunderstorms too
  if (code >= 45) return "fog";
  if (celsius <= 0) return "cold";
  if (code >= 2) return "cloudy";
  return isDay ? "sunny" : "clear";
}

const countryNames = new Intl.DisplayNames("en", { type: "region", style: "short" });

// Seattle, WA in the US and Bristol, UK elsewhere
export function formatPlace(city: string | null, region: string | null, country: string | null) {
  if (!city) return "";

  const area = country === "US" ? region : country && countryNames.of(country);
  return area ? `${city}, ${area}` : city;
}

export function formatTemperature(celsius: number, country: string | null) {
  return country === "US"
    ? `${Math.round(celsius * 1.8 + 32)}°F`
    : `${Math.round(celsius)}°C`;
}
