import { readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
const [file, address] = process.argv.slice(2);
if (!file || !address)
  throw Error(
    "Usage: node integration/pitch-party-box.mjs <Pitch content-config.js> <Party Box URL>",
  );
const url = new URL(address);
if (
  url.protocol !== "https:" &&
  !(
    url.protocol === "http:" &&
    ["127.0.0.1", "localhost"].includes(url.hostname)
  )
)
  throw Error("Use HTTPS or a loopback URL");
if (url.username || url.password || url.hash)
  throw Error("Use a site URL without credentials or hash");
url.searchParams.set("embed", "1");
const location = resolve(file),
  source = await readFile(location, "utf8");
const envelope = /^(window\.PITCH_CONFIG\s*=\s*)(\{[\s\S]*\})(;\s*)$/.exec(
  source,
);
if (!envelope)
  throw Error("Pitch config is not the expected JSON-backed assignment");
const config = JSON.parse(envelope[2]);
const party = config.chapters?.find((chapter) => chapter.id === "party-box");
if (!party) throw Error("The existing party-box chapter was not found");
party.openMode = "website";
party.website = {
  id: "party-box-experience",
  title: "PARTY BOX",
  url: url.href,
  bridge: true,
  preserveState: false,
  returnTo: "origin",
};
const backup = location + ".pre-party-v2." + Date.now();
await copyFile(location, backup);
await writeFile(
  location,
  envelope[1] + JSON.stringify(config, null, 2) + envelope[3],
);
console.log("PARTY BOX chapter linked. Backup:", backup);
