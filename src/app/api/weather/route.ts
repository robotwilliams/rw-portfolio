import { formatPlace, formatTemperature, getWeatherKind, type Weather } from "@/lib/weather";

// Vercel works out roughly where a visitor is and adds it to the request.
// Your own computer has no such headers, so it gets Seattle.
function getLocation({ headers }: Request) {
  if (process.env.NODE_ENV === "development") {
    return { latitude: "47.6", longitude: "-122.3", city: "Seattle", region: "WA", country: "US" };
  }

  return {
    latitude: headers.get("x-vercel-ip-latitude"),
    longitude: headers.get("x-vercel-ip-longitude"),
    city: headers.get("x-vercel-ip-city"), // Encoded, like San%20Francisco
    region: headers.get("x-vercel-ip-country-region"),
    country: headers.get("x-vercel-ip-country"),
  };
}

async function getWeather(request: Request): Promise<Weather | null> {
  const { latitude, longitude, city, region, country } = getLocation(request);
  if (!latitude || !longitude) return null;

  // One decimal is about 10 km. Nothing else about the visitor is sent.
  const query = new URLSearchParams({
    latitude: Number(latitude).toFixed(1),
    longitude: Number(longitude).toFixed(1),
    current: "temperature_2m,weather_code,is_day",
  });

  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    const { temperature_2m: celsius, weather_code: code, is_day: isDay } = (await response.json()).current;
    if (typeof celsius !== "number" || typeof code !== "number") return null;

    return {
      kind: getWeatherKind(code, celsius, isDay !== 0),
      temperature: formatTemperature(celsius, country),
      place: formatPlace(city && decodeURIComponent(city), region, country),
    };
  } catch {
    return null;
  }
}

// Sends null when the weather is unknown, and the desktop stays as it is
export async function GET(request: Request) {
  const weather = await getWeather(request);

  return Response.json(weather, {
    headers: { "Cache-Control": weather ? "private, max-age=900" : "no-store" },
  });
}
