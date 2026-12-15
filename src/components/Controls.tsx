import { sendGTMEvent } from "@next/third-parties/google";
import { useContext, useState } from "react";
import { useCountFirstUse } from "@/lib/track";
import { WEATHER_LABELS, type WeatherKind } from "@/lib/weather";
import { DesktopContext, type TimeOfDay } from "./DesktopContext";

// Sunny and cloudy skies look the same as a clear one
const skies: WeatherKind[] = ["clear", "fog", "rain", "sleet", "snow", "hail", "cold"];

const weathers = Object.fromEntries(skies.map((kind) => [kind, WEATHER_LABELS[kind]]));
const times = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", night: "Night" };
const scenes = { meadow: "Meadow", city: "City", sea: "Sea" };

interface ControlProps {
  label: string;
  options: Record<string, string>;
  value: string;
  onPick: (value: string) => void;
}

function Control({ label, options, value, onPick }: ControlProps) {
  return (
    <label>
      {label}
      <select
        className="form-input"
        value={value}
        onChange={(e) => {
          onPick(e.target.value);
          sendGTMEvent({
            event: "scenery_change",
            setting: label,
            setting_value: options[e.target.value],
          });
        }}
      >
        {Object.entries(options).map(([option, name]) => (
          <option key={option} value={option}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

// Changes the sky until the page is refreshed. Live follows the visitor's weather and clock.
export default function Controls() {
  const { scenery, setScenery } = useContext(DesktopContext);
  const countUse = useCountFirstUse("Controls");
  const [scene, setScene] = useState(() => document.documentElement.dataset.scene ?? "meadow");

  return (
    <div className="controls" onChange={countUse}>
      <Control
        label="Weather"
        options={{ live: "Live", ...weathers }}
        value={scenery.kind ?? "live"}
        onPick={(value) =>
          setScenery({ ...scenery, kind: value === "live" ? undefined : (value as WeatherKind) })
        }
      />
      <Control
        label="Time"
        options={{ live: "Live", ...times }}
        value={scenery.time ?? "live"}
        onPick={(value) =>
          setScenery({ ...scenery, time: value === "live" ? undefined : (value as TimeOfDay) })
        }
      />
      <Control
        label="Scene"
        options={scenes}
        value={scene}
        onPick={(value) => {
          document.documentElement.dataset.scene = value;
          setScene(value);
        }}
      />
      <p>Live matches your weather and clock. Changes last until you refresh.</p>
    </div>
  );
}
