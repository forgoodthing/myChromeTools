import { afterEach, describe, expect, it } from "vitest";
import { createBackgroundController } from "../../src/background/index";
import { exportSession } from "../../src/background/helper-client";
import { createHelperServer } from "../../../helper/src/server";

let closeServer: (() => Promise<void>) | null = null;

afterEach(async () => {
  if (closeServer) {
    await closeServer();
    closeServer = null;
  }
});

describe("recording export integration", () => {
  it("posts the recorded session to the helper service", async () => {
    const server = await createHelperServer();
    await server.listen({ host: "127.0.0.1", port: 4317 });
    closeServer = () => server.close();

    const controller = createBackgroundController({
      exportSession: (session) => exportSession(session),
    });

    controller.startRecording({
      tabId: 1,
      windowId: 1,
      url: "https://example.com",
    });
    controller.addNote("Verify login result");

    const result = await controller.stopRecording();

    expect(result).toMatchObject({
      dir: expect.stringContaining("exports/"),
      htmlPath: expect.stringContaining("/index.html"),
      pdfPath: expect.stringContaining("/index.pdf"),
    });
  });
});
