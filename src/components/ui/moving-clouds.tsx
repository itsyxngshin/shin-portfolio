export function MovingClouds() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Cloud 1 — Upper Sky (Goldenrod-tinted sunlit cloud) */}
      <div
        className="animate-cloud-slow absolute top-[6%] -left-48 opacity-70 dark:opacity-25"
        style={{ animationDelay: "-12s" }}
      >
        <div className="animate-cloud-bob">
          <svg
            width="280"
            height="110"
            viewBox="0 0 280 110"
            fill="none"
            className="text-white drop-shadow-[0_12px_28px_rgba(229,160,13,0.18)] dark:text-brand-purple/40"
          >
            <path
              d="M52 94H224C249.4 94 270 74.6 270 50.5C270 28.4 252.6 10.2 230.2 7.4C220.4 -6 196.2 -1.2 184 12.6C173.4 4.2 158.1 1.6 144.2 8.2C128.4 15.6 121.3 31.8 119.5 39.2C112.1 34.4 102.6 32 92.5 33.4C72.2 36.2 58.6 52.8 57.6 61.5C35.8 63.1 18 76.2 18 89.2C18 92.2 31.8 94 52 94Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>

      {/* Cloud 2 — Mid Sky (Soft Lavender-White cloud) */}
      <div
        className="animate-cloud-medium absolute top-[34%] -left-56 opacity-60 dark:opacity-20"
        style={{ animationDelay: "-24s" }}
      >
        <div className="animate-cloud-bob" style={{ animationDelay: "-3s" }}>
          <svg
            width="340"
            height="120"
            viewBox="0 0 340 120"
            fill="none"
            className="text-surface drop-shadow-[0_14px_30px_rgba(109,40,217,0.12)] dark:text-goldenrod/30"
          >
            <path
              d="M46 106H282C309.6 106 332 85.4 332 60C332 36.6 313 17.5 289.2 14.8C276.5 1.8 253.8 -1.4 235.6 9.6C219.8 -2.8 194.2 -1.2 179.4 13.4C161.2 6.8 139.8 12.2 127.6 28.6C116.4 24.4 103.6 24.8 92.4 30.8C74.2 40.4 64.8 59.8 66 72.4C38.6 74.2 14 87.6 14 101.2C14 104.6 27.6 106 46 106Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>

      {/* Cloud 3 — Lower Horizon (Compact Mint-tinted puff) */}
      <div
        className="animate-cloud-fast absolute top-[68%] -left-44 opacity-65 dark:opacity-20"
        style={{ animationDelay: "-6s" }}
      >
        <div className="animate-cloud-bob" style={{ animationDelay: "-1.5s" }}>
          <svg
            width="230"
            height="92"
            viewBox="0 0 230 92"
            fill="none"
            className="text-white drop-shadow-[0_10px_24px_rgba(16,185,129,0.14)] dark:text-accent-sky/30"
          >
            <path
              d="M38 80H188C207.9 80 224 65.2 224 46.8C224 29.8 210 15.8 192.4 14.2C182.8 4.4 166.4 3.4 154.6 12.4C141.4 3.6 121.6 6.2 111.2 19.6C101.2 16.4 89.6 18.2 81.2 25.4C69.6 35.4 64.6 49.4 66 56.8C44.4 58.2 22 67.6 22 76.6C22 78.8 29.2 80 38 80Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}