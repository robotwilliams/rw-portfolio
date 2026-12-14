/** @jest-environment node */
import { GET } from "@/app/api/weather/route";

const seattle = {
  "x-vercel-ip-latitude": "47.6062",
  "x-vercel-ip-longitude": "-122.3321",
  "x-vercel-ip-city": "SeaTac%20Heights",
  "x-vercel-ip-country-region": "WA",
  "x-vercel-ip-country": "US",
};

const ask = async (headers: Record<string, string>) =>
  (await GET(new Request("http://localhost/api/weather", { headers }))).json();

const mockFetch = jest.spyOn(global, "fetch");

beforeEach(() => {
  mockFetch.mockReset();
  mockFetch.mockImplementation(async () =>
    Response.json({ current: { temperature_2m: 8.4, weather_code: 61 } })
  );
});

describe("weather route", () => {
  it("looks up a rounded location and sends back the weather", async () => {
    expect(await ask(seattle)).toEqual({
      kind: "rain",
      temperature: "47°F",
      place: "SeaTac Heights, WA",
    });

    const [url] = mockFetch.mock.calls[0];
    expect(url).toContain("latitude=47.6&longitude=-122.3&");
    expect(url).not.toContain("SeaTac");
  });

  it("sends null when the location is unknown", async () => {
    expect(await ask({})).toBeNull();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("sends null when the weather service fails", async () => {
    mockFetch.mockImplementation(async () => Response.json({ error: true }, { status: 500 }));
    expect(await ask(seattle)).toBeNull();

    mockFetch.mockImplementation(async () =>
      Response.json({ current: { temperature_2m: null, weather_code: null } })
    );
    expect(await ask(seattle)).toBeNull();

    mockFetch.mockRejectedValue(new Error("offline"));
    expect(await ask(seattle)).toBeNull();
  });
});
