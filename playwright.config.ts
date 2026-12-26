import { defineConfig } from "@playwright/test";
export default defineConfig({
  webServer: {
    command: "npm run start -- -p 3198",
    url: "http://localhost:3198",
  },
  use: {
    launchOptions: {
      executablePath: process.env.PW_BROWSER,
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
      ],
    },
    permissions: ["microphone"],
    baseURL: "http://localhost:3198",
    viewport: { width: 360, height: 760 },
  },
});
