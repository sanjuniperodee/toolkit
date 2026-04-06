import type { NextConfig } from "next";

/**
 * Рантайм `@ffmpeg/ffmpeg` грузим с unpkg (см. `src/lib/ffmpeg-client.ts`), не из bundle —
 * иначе Webpack не разрешает Worker внутри пакета. `@ffmpeg/util` остаётся в bundle.
 * В package.json `build`/`dev` с `--webpack`, если Turbopack не подходит.
 */
const nextConfig: NextConfig = {
  transpilePackages: ["@ffmpeg/util"],
};

export default nextConfig;
