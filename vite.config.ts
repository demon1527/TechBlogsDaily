import { defineConfig } from "vite";
import vinext from "vinext";

// Firebase Hosting serves the static export from /out. No Cloudflare runtime,
// Workers plugin, image optimizer, or platform-specific bindings are required.
export default defineConfig({
  plugins: [vinext()],
});
