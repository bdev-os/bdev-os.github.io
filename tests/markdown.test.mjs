import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const markdownContent = readFileSync('README.md', 'utf8');
const htmlContent = readFileSync('index.html', 'utf8');

function extractHtmlTitle(html) {
  const match = html.match(/<title>([^<]+)<\/title>/i);
  return match ? match[1].trim() : '';
}

function extractCanonicalUrl(html) {
  const match = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  return match ? match[1].trim() : '';
}

test('markdown follows formatting and structure conventions', () => {
  const lines = markdownContent.split(/\r?\n/);
  const h1Lines = lines.filter((line) => /^# /.test(line));
  assert.equal(h1Lines.length >= 1, true, 'Missing main H1 heading');

  const hasTrailingSpaces = lines.some((line) => /[ \t]+$/.test(line) && !line.endsWith('  '));
  assert.equal(hasTrailingSpaces, false, 'Found unexpected trailing whitespace');

  const hasUnclosedCodeFence = (markdownContent.match(/^```/gm) || []).length % 2 !== 0;
  assert.equal(hasUnclosedCodeFence, false, 'Unclosed markdown code fence detected');

  const hasValidConventionalMention = /Conventional Commits|feat:|fix:|docs:|chore:/i.test(markdownContent);
  assert.equal(hasValidConventionalMention, true, 'Missing conventions reference in markdown');
});

test('markdown is synchronized with index.html metadata and domain', () => {
  const htmlTitle = extractHtmlTitle(htmlContent);
  const canonicalUrl = extractCanonicalUrl(htmlContent);

  assert.equal(htmlTitle.length > 0, true, 'Missing <title> in index.html');
  assert.equal(canonicalUrl.length > 0, true, 'Missing canonical URL in index.html');

  const normalizedDomain = canonicalUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  assert.equal(
    markdownContent.includes(normalizedDomain),
    true,
    `README.md does not reference canonical domain ${normalizedDomain}`
  );
});