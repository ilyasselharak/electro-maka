import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Electro Maka : l'électroménager, vu de l'intérieur";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const drawing = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/images/atelier/washer-og.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1B3FAE", padding: 22 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", border: "5px solid #F2F5FA", borderRadius: 12, color: "#F2F5FA", paddingLeft: 52 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
            <div style={{ fontSize: 40 }}>Electro Maka</div>
            <div style={{ fontSize: 74, lineHeight: 1.02, letterSpacing: -2, marginTop: 26 }}>L&apos;électroménager, vu de l&apos;intérieur.</div>
          </div>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img src={drawing} width={530} height={530} />
        </div>
      </div>
    ),
    size,
  );
}
