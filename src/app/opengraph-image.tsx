import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Electro Maka : l'électroménager livré chez vous, payé à la porte";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FES = "#0E5A47";
const CHAUX = "#F5F8F6";
const ENCRE = "#16211E";
const SAFRAN = "#F2B33D";

/** Same stamp as the header logo (components/brand/logo.tsx), Vert de Fès on the white slip. */
const stamp = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><g transform="rotate(-6 20 20)" fill="none" stroke="${FES}" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="18.2" stroke-width="2.6"/><circle cx="20" cy="20" r="14.4" stroke-width="1.3" stroke-dasharray="1.9 2.3"/><path d="M11.2 14.2h17.6v4H11.2z" stroke-width="2"/><path d="M12.6 18.2v9.4h14.8v-9.4" stroke-width="2"/><path d="M20 14.2v4" stroke-width="1.6"/><path d="M16.3 22.6l2.6 2.6 5-5.4" stroke="${SAFRAN}" stroke-width="2.6"/></g></svg>`,
).toString("base64")}`;

export default async function OgImage() {
  const drawing = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/images/atelier/washer-og.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: CHAUX, padding: 34 }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", background: "#FFFFFF", border: `2px dashed ${FES}`, borderRadius: 10, color: ENCRE, paddingLeft: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 590, paddingRight: 24 }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 700, color: ENCRE }}>
              {/* eslint-disable-next-line jsx-a11y/alt-text */}
              <img src={stamp} width={72} height={72} style={{ marginRight: 18 }} />
              Electro Maka
            </div>
            <div style={{ fontSize: 60, lineHeight: 1.06, letterSpacing: -1.5, marginTop: 30, color: ENCRE }}>L&apos;électroménager livré chez vous, payé à la porte.</div>
            <div style={{ display: "flex", marginTop: 34 }}>
              <div style={{ display: "flex", border: `4px solid ${FES}`, borderRadius: 999, color: FES, fontSize: 30, fontWeight: 700, padding: "8px 26px", transform: "rotate(-4deg)" }}>Paiement à la livraison</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", alignSelf: "stretch", margin: 18, marginLeft: 0, width: 470, background: FES, borderRadius: 8 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img src={drawing} width={440} height={440} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
