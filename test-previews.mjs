import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { themes } = JSON.parse(readFileSync(new URL("./catalog.json", import.meta.url)));
test("Built-in themes appear once alongside downloadable themes", () => {
  const ids = new Set(themes.map(t => t.id));
  assert.equal(ids.size, themes.length);
  for (const id of ["persona5", "persona3reload", "classic"]) {
    const theme = themes.find(t => t.id === id);
    assert.ok(theme?.isBuiltIn && !theme.downloadUrl, id);
  }
});

for (const theme of themes) {
  test("Preview PNG for " + theme.id, () => {
    const path = "previews/" + theme.id + ".png";
    assert.equal(theme.previewImage, "https://raw.githubusercontent.com/Milkyponi/ky-poni-themes/main/" + path);
    const bytes = readFileSync(new URL(path, import.meta.url));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.ok(bytes.readUInt32BE(16) && bytes.readUInt32BE(20));
  });
}
