const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function readModule(filename) {
  const source = fs.readFileSync(filename, "utf8");
  const context = { exports: {} };
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  vm.runInNewContext(outputText, context, { filename });
  return context.exports;
}

const { JOURNEY_STOPS, journeyAt } = readModule("src/data/journeyState.ts");
const { phoneScrollAt, desktopScrollAt } = readModule("src/components/sv/mobile-scroll.ts");

function scrollFraction(stopIndex, mobile) {
  const progress = JOURNEY_STOPS[stopIndex].at;
  return mobile ? phoneScrollAt(progress) : desktopScrollAt(progress);
}

module.exports = { journeyAt, scrollFraction };
