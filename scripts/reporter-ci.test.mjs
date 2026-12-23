import { createInterface } from 'node:readline';

const ansiRed = '\u001b[31m';
const ansiGreen = '\u001b[32m';
const ansiReset = '\u001b[0m';

const lineReader = createInterface({ input: process.stdin, crlfDelay: Infinity });
let totalFailures = 0;
let hasTestFailure = false;

function isNoiseLine(line) {
  const trimmedLine = line.trim();
  if (trimmedLine.startsWith('at ')) {
    return true;
  }
  if (/^(AssertionError|TestAlert|code:|actual:|expected:|operator:|diff:|generatedMessage:|stack:|\})$/.test(trimmedLine)) {
    return true;
  }
  if (/^\d+\s*!==\s*\d+$/.test(trimmedLine)) {
    return true;
  }
  return false;
}

for await (const rawLine of lineReader) {
  if (isNoiseLine(rawLine)) {
    continue;
  }

  if (rawLine.includes('[ALERTA:') || rawLine.includes('✖ ') || rawLine.includes('not ok ')) {
    totalFailures += 1;
    hasTestFailure = true;
    console.error(`${ansiRed}${rawLine}${ansiReset}`);
    continue;
  }

  if (rawLine.includes('✔ ') || rawLine.includes('ok ')) {
    console.log(`${ansiGreen}${rawLine}${ansiReset}`);
    continue;
  }

  const failMatch = rawLine.match(/ℹ\s+fail\s+(\d+)/);
  if (failMatch) {
    const reportedFailures = Number(failMatch[1]);
    if (reportedFailures > 0) {
      hasTestFailure = true;
    }
    console.log(`${ansiRed}${rawLine}${ansiReset}`);
    continue;
  }

  console.log(rawLine);
}

if (hasTestFailure) {
  console.error(`${ansiRed}Resumen: ${totalFailures} alerta(s)/fallo(s) detectado(s).${ansiReset}`);
  process.exitCode = 1;
}