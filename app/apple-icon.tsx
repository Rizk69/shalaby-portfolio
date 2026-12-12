import { ImageResponse } from "next/og";

// iOS home-screen icon (Safari ignores SVG favicons for this).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#061528",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64">
          <path
            d="M11 46V18h6.2L28 33.2 38.8 18H45v28h-6.4V29.4L29.9 41.6h-3.8L17.4 29.4V46z"
            fill="#13B9FD"
          />
          <circle cx="51.5" cy="43" r="3" fill="#00B4AB" />
        </svg>
      </div>
    ),
    size
  );
}
