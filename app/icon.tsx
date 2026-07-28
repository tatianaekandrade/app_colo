import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ alignItems: "center", background: "#fbf8f3", display: "flex", height: "100%", justifyContent: "center", width: "100%" }}>
        <div style={{ alignItems: "center", background: "#e88769", borderRadius: 116, boxShadow: "inset -34px -34px 0 rgba(158,72,54,0.12)", display: "flex", height: 376, justifyContent: "center", transform: "rotate(-7deg)", width: 376 }}>
          <div style={{ border: "24px solid white", borderBottomColor: "transparent", borderRadius: 140, height: 182, position: "absolute", width: 144 }} />
          <div style={{ background: "white", borderRadius: "50%", bottom: 132, height: 54, position: "absolute", width: 54 }} />
        </div>
      </div>
    ),
    size,
  );
}
