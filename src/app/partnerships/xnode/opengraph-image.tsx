import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt =
  "OPOPA Partners and XNode collaboration proposal, December 2026";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          background: "#f3f0e8",
          color: "#121417",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#5c6168",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 14, height: 14, background: "#b01e28" }} />
            Strategic collaboration proposal
          </div>
          <div>December 2026</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 68,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
              maxWidth: 980,
            }}
          >
            Your commercial bridge to Europe.
          </div>
          <div style={{ fontSize: 28, color: "#5c6168" }}>
            OPOPA Partners × XNode
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #d4cfc5",
            paddingTop: 22,
            fontSize: 22,
            color: "#5c6168",
          }}
        >
          <span>Business delegations · Technology partnerships</span>
          <span style={{ color: "#b01e28" }}>Europe · China</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
