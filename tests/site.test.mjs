import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const rootDirectory = process.cwd();
const htmlContent = readFileSync(resolve(rootDirectory, 'index.html'), 'utf8');
const ansiRed = '\u001b[31m';
const ansiReset = '\u001b[0m';
let totalFailures = 0;

function formatRed(message) {
  return `${ansiRed}${message}${ansiReset}`;
}

function createAlertCollector() {
  const alerts = [];

  function record(scope, error) {
    const detail = error instanceof Error ? error.message : String(error);
    const formattedAlert = formatRed(`[ALERTA:${scope}] ${detail}`);
    alerts.push(formattedAlert);
    totalFailures += 1;
    console.error(formattedAlert);
  }

  function run(scope, checkCallback) {
    try {
      checkCallback();
    } catch (error) {
      record(scope, error);
    }
  }

function assertNone(label) {
    if (alerts.length > 0) {
      const failureError = new Error(formatRed(`${label}: ${alerts.length} fallo(s) (total: ${totalFailures})`));
      failureError.name = 'TestAlert';
      failureError.stack = '';
      throw failureError;
    }
  }

  return { run, assertNone };
}

function resolveSafePath(relativePath) {
  const cleanedPath = relativePath.split('?')[0].split('#')[0].replace(/^\//, '');
  const candidatePath = resolve(rootDirectory, cleanedPath);
  const allowedPrefix = `${rootDirectory}${sep}`;
  if (candidatePath !== rootDirectory && !candidatePath.startsWith(allowedPrefix)) {
    throw new Error(`Path escapes project root: ${relativePath}`);
  }
  return candidatePath;
}

function tryReadNonEmptyFile(relativePath) {
  try {
    const targetPath = resolveSafePath(relativePath);
    const content = readFileSync(targetPath, 'utf8');
    if (content.trim().length === 0) {
      return { status: 'empty', path: relativePath, content: '' };
    }
    return { status: 'ok', path: relativePath, content };
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return { status: 'missing', path: relativePath, content: '' };
    }
    return { status: 'error', path: relativePath, error };
  }
}

function findFirstAsset(candidates) {
  let firstError = null;
  for (const candidate of candidates) {
    const result = tryReadNonEmptyFile(candidate);
    if (result.status === 'ok') {
      return result;
    }
    if (result.status === 'error' && !firstError) {
      firstError = result;
    }
  }
  if (firstError) {
    return firstError;
  }
  return { status: 'missing', path: candidates[0], content: '' };
}

function extractAttributeValue(tag, attributeName) {
  const pattern = new RegExp(`${attributeName}=["']([^"']+)["']`, 'i');
  const match = tag.match(pattern);
  return match ? match[1].trim() : '';
}

test('index.html is well-formed and includes required SEO tags', () => {
  const collector = createAlertCollector();

  collector.run('seo-tags', () => {
    assert.match(htmlContent, /<!doctype html>/i, 'Missing <!doctype html>');
    assert.match(htmlContent, /<html[^>]+lang=["'][^"']+["']/i, 'Missing lang attribute on <html>');
    assert.match(htmlContent, /<meta[^>]+charset=["']utf-8["']/i, 'Missing UTF-8 charset meta');
    assert.match(htmlContent, /<meta[^>]+name=["']viewport["']/i, 'Missing viewport meta');
    assert.match(htmlContent, /<meta[^>]+name=["']description["']/i, 'Missing meta description');
    assert.match(htmlContent, /<link[^>]+rel=["']canonical["']/i, 'Missing canonical link');
    assert.match(htmlContent, /<meta[^>]+property=["']og:title["']/i, 'Missing og:title');
    assert.match(htmlContent, /<meta[^>]+property=["']og:description["']/i, 'Missing og:description');
    assert.match(htmlContent, /<meta[^>]+property=["']og:image["']/i, 'Missing og:image');
  });

  collector.run('json-ld', () => {
    const jsonLdBlocks = [...htmlContent.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(jsonLdBlocks.length > 0, 'Missing JSON-LD structured data');

    for (const block of jsonLdBlocks) {
      const rawJson = block[1].trim();
      assert.ok(rawJson.length > 0, 'Empty JSON-LD block');
      assert.doesNotThrow(() => JSON.parse(rawJson), 'Invalid JSON-LD syntax');
    }
  });

  collector.assertNone('index.html SEO/JSON-LD');
});

test('referenced local CSS and JS assets exist and are non-empty', () => {
  const collector = createAlertCollector();

  collector.run('local-assets', () => {
    const missingAssets = [];

    const stylesheetTags = [...htmlContent.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
    for (const tag of stylesheetTags) {
      const rel = extractAttributeValue(tag, 'rel').toLowerCase();
      if (!rel.split(/\s+/).includes('stylesheet')) {
        continue;
      }
      const href = extractAttributeValue(tag, 'href');
      if (!href || /^https?:\/\//i.test(href) || href.startsWith('//')) {
        continue;
      }
      const asset = findFirstAsset([href, `public/${href.replace(/^\//, '')}`]);
      if (asset.status !== 'ok') {
        missingAssets.push(`CSS: ${href} (${asset.status})`);
      }
    }

    const scriptTags = [...htmlContent.matchAll(/<script\b[^>]*>/gi)].map((match) => match[0]);
    for (const tag of scriptTags) {
      const src = extractAttributeValue(tag, 'src');
      if (!src || /^https?:\/\//i.test(src) || src.startsWith('//')) {
        continue;
      }
      const asset = findFirstAsset([src, `public/${src.replace(/^\//, '')}`]);
      if (asset.status !== 'ok') {
        missingAssets.push(`JS: ${src} (${asset.status})`);
      }
    }

    assert.equal(missingAssets.length, 0, `Missing or empty assets -> ${missingAssets.join(', ')}`);
  });

  collector.assertNone('local CSS/JS assets');
});

test('manifest, favicon, sitemap, robots and llms.txt exist', () => {
  const collector = createAlertCollector();

  collector.run('portal-files', () => {
    const issues = [];

    const manifest = findFirstAsset([
      'public/manifest.webmanifest',
      'public/site.webmanifest',
      'manifest.webmanifest',
      'site.webmanifest'
    ]);

    if (manifest.status !== 'ok') {
      issues.push(`manifest (${manifest.status})`);
    } else {
      try {
        const parsedManifest = JSON.parse(manifest.content);
        if (typeof parsedManifest.name !== 'string' || parsedManifest.name.trim().length === 0) {
          issues.push(`${manifest.path} (missing name)`);
        }
      } catch {
        issues.push(`${manifest.path} (invalid JSON)`);
      }
    }

    const favicon = findFirstAsset([
      'public/favicon.ico',
      'public/favicon.svg',
      'public/favicon.png',
      'public/assets/images/favicon.svg',
      'public/assets/images/favicon.png',
      'favicon.ico',
      'favicon.svg',
      'assets/images/favicon.svg',
      'assets/images/favicon.png'
    ]);
    if (favicon.status !== 'ok') {
      issues.push(`favicon (${favicon.status})`);
    }

    const requiredAssets = [
      ['sitemap.xml', ['public/sitemap.xml', 'sitemap.xml']],
      ['robots.txt', ['public/robots.txt', 'robots.txt']],
      ['llms.txt', ['public/llms.txt', 'public/llm.txt', 'llms.txt', 'llm.txt']]
    ];

    for (const [label, candidates] of requiredAssets) {
      const result = findFirstAsset(candidates);
      if (result.status !== 'ok') {
        issues.push(`${label} (${result.status})`);
      }
    }

    assert.equal(issues.length, 0, `Missing or invalid portal files -> ${issues.join(', ')}`);
  });

  collector.assertNone('portal files');
});