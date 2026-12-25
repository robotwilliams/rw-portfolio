import Image from "next/image";

// Tiny 7 pixel symbols for buttons, shown at twice their size
export type GlyphName =
  | "prev"
  | "next"
  | "arrow-out"
  | "copy"
  | "check"
  | "play"
  | "play-large"
  | "pause"
  | "stop"
  | "skip-back"
  | "skip-forward"
  | "sound"
  | "mute"
  | "fullscreen";

export default function PixelGlyph({ name }: { name: GlyphName }) {
  return (
    <Image
      className="pixel-icon"
      src={`/images/glyphs/glyph-${name}.png`}
      alt=""
      width={14}
      height={14}
      loading="eager"
      unoptimized
    />
  );
}
