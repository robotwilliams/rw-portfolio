import Image from "next/image";

// Tiny 7 pixel symbols for buttons, shown at twice their size
export default function PixelGlyph({ name }: { name: "prev" | "next" | "arrow-out" | "copy" | "check" }) {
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
