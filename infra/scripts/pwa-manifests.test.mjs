import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const origin = "https://ddukkit.com";
const products = [];
const add = (path, scope, launch, expectedId = launch) => {
  const file = new URL(path, root);
  const data = JSON.parse(readFileSync(file, "utf8"));
  const manifestUrl = new URL(scope + path.split("/").at(-1), origin);
  const start = new URL(data.start_url, manifestUrl);

  // A relative id resolves against the origin, unlike start_url and scope.
  const id = new URL(data.id ?? start.href, start.origin);
  id.hash = "";
  products.push({ path, file, data, start, id, manifestUrl, scope, launch, expectedId });
};

for (const app of ["font", "kit", "sign", "sticker", "textmoji"]) {
  add(`apps/${app}/frontend/public/manifest.webmanifest`, `/${app}/`, `/${app}/studio`);
}
for (const app of ["files", "geulkkumi", "gwangclick", "mood", "naengbiseo"]) {
  const scope = app === "naengbiseo" ? "/fridge/" : `/${app}/`;
  add(`static-apps/${app}/manifest.webmanifest`, scope, scope);
}
// Localized entry points are one installable directory, not five products.
for (const locale of ["ko", "en", "ja", "de", "pt-br"]) {
  add(`home/public/discover/${locale}.webmanifest`, "/discover/", `/discover/${locale}.html`, "/discover/");
}

test("separate products never replace another installed app", () => {
  const owners = new Map();
  for (const { path, id, scope } of products) {
    const existing = owners.get(id.href);
    if (existing) assert.equal(existing.scope, scope, `${existing.path} and ${path} both use ${id.href}`);
    owners.set(id.href, { path, scope });
  }
  assert.equal(owners.size, 11);
});

for (const { path, file, data, start, id, manifestUrl, scope, launch, expectedId } of products) {
  test(`${path} has a stable install ID, launch URL, scope and icons`, () => {
    assert.equal(data.id, expectedId);
    assert.equal(id.href, origin + expectedId);
    assert.equal(start.href, origin + launch);
    assert.equal(new URL(data.scope, manifestUrl).href, origin + scope);
    assert.equal(data.display, "standalone");
    for (const size of [192, 512]) {
      const icon = data.icons.find(i => i.type === "image/png" && i.sizes === `${size}x${size}`);
      assert.ok(icon, `missing ${size}px icon`);
      const png = readFileSync(new URL(icon.src, file));
      assert.equal(png.toString("ascii", 1, 4), "PNG");
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size, size]);
    }
  });
}
