import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const manifest = {
  manifest_version: 3,
  name: "Browser Step Recorder",
  version: "0.0.1",
  permissions: ["storage", "tabs", "scripting", "downloads", "activeTab"],
  host_permissions: ["<all_urls>"],
  background: {
    service_worker: "background.js",
    type: "module",
  },
  options_page: "src/options/index.html",
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["content.js"],
    },
  ],
};

const manifestPath = resolve("dist", "manifest.json");
await mkdir(dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
