import { defineConfig, triggers } from "cf/config";

export default defineConfig(({ isPreview }) => ({
  worker: {
    name: "2048-game",
    compatibilityDate: "2026-12-01",
    previewUrls: true,
    assets: {
      notFoundHandling: "single-page-application",
    },
    ...(isPreview
      ? {}
      : {
          triggers: [
            triggers.fetch({
              pattern: "2048.harunon.club/*",
              zone: "harunon.club",
            }),
          ],
        }),
  },
}));
