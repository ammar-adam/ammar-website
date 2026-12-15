// Run with node scripts/bake-mural.cjs after editing the original artwork.
// Rasterize the grain and displacement filters once, outside the page's paint path.
const { readFileSync } = require("node:fs");
const path = require("node:path");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const ts = require("typescript");

const source = readFileSync(path.join(__dirname, "CityMural.tsx"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 },
});
const art = {};
new Function("exports", "require", outputText)(art, require);

async function bake(mobile) {
  const svg = renderToStaticMarkup(React.createElement(art.CityMural, { id: "mural", mobile }));
  const name = mobile ? "city-mural-phone.webp" : "city-mural-wide.webp";
  await sharp(Buffer.from(svg)).webp({ quality: 66, effort: 5 }).toFile(path.join(__dirname, "../src/components/sv", name));
}

Promise.all([bake(true), bake(false)]).catch(error => { console.error(error); process.exitCode = 1; });
