import { WEATHER_LABELS, type Weather } from "@/lib/weather";
import PixelIcon from "./PixelIcon";
import usePopup from "./usePopup";
import WindowTitlebar from "./WindowTitlebar";

// A small icon on the desktop that opens the weather where the visitor is
export default function WeatherReadout({ kind, temperature, place }: Weather) {
  const { isOpen, close, popupProps, buttonProps } = usePopup();
  const icon = `weather-${kind}` as const;

  return (
    <div className="weather-readout" {...popupProps}>
      <button className="weather-button" aria-label="Weather in your area" data-track="Weather" {...buttonProps}>
        <PixelIcon name={icon} />
      </button>
      {isOpen && (
        <aside className="retro-window active weather-popup" aria-label="Weather" data-place="Weather">
          <WindowTitlebar title="Weather" icon={icon} onClose={close} />
          <div className="weather-paper">
            <p className="weather-now">
              {temperature} <span>{WEATHER_LABELS[kind]}</span>
            </p>
            <p>Weather in your area</p>
            {place && <p className="weather-place">{place}</p>}
          </div>
        </aside>
      )}
    </div>
  );
}
