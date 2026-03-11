import Parser from 'rss-parser';
import { JSDOM } from 'jsdom';
import { Readability } from '@mozilla/readability';
import { config } from '../config.js';
import type { ArticleCandidate } from '../types.js';
import { cleanText, fetchText } from './http.js';

const parser = new Parser();

interface RssEntry {
  title: string;
  link: string;
  pubDate?: string;
  contentSnippet?: string;
  content?: string;
  enclosure?: { url?: string };
}

async function parseRssCandidates(
  sourceName: string,
  feedUrl: string,
  limit: number,
): Promise<ArticleCandidate[]> {
  const xml = await fetchText(feedUrl);
  const feed = await parser.parseString(xml);
  const items = (feed.items || [])
    .filter((item): item is Parser.Item & RssEntry => Boolean(item.title && item.link))
    .slice(0, limit);

  const candidates = await Promise.all(
    items.map(async (item) => {
      try {
        return await extractArticle({
          sourceName,
          title: item.title!,
          url: item.link!,
          publishedAt: item.pubDate || null,
          summary: item.contentSnippet || item.content || null,
          imageUrl: item.enclosure?.url || null,
        });
      } catch {
        return {
          sourceName,
          title: item.title!,
          articleUrl: item.link!,
          publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : null,
          score: null,
          summary: cleanText(item.contentSnippet || item.content || ''),
          content: cleanText(item.content || item.contentSnippet || item.title || ''),
          imageUrl: item.enclosure?.url || null,
        } satisfies ArticleCandidate;
      }
    }),
  );

  return candidates.filter((candidate) => candidate.content.length > 120);
}

async function extractAnthropicCandidates(limit: number): Promise<ArticleCandidate[]> {
  const html = await fetchText(config.sources.anthropicNewsUrl);
  const dom = new JSDOM(html, { url: config.sources.anthropicNewsUrl });
  const anchors = Array.from(
    dom.window.document.querySelectorAll('a[href^="/news/"], a[href*="/news/"]') as ArrayLike<{
      getAttribute: (name: string) => string | null;
    }>,
  );
  const links = anchors
    .map((anchor) => anchor.getAttribute('href'))
    .filter((href): href is string => Boolean(href))
    .map((href) => new URL(href, config.sources.anthropicNewsUrl).toString())
    .filter((href) => href !== config.sources.anthropicNewsUrl)
    .filter((href, index, all) => all.indexOf(href) === index)
    .slice(0, limit);

  const candidates = await Promise.all(
    links.map((url) =>
      extractArticle({
        sourceName: 'Claude / Anthropic',
        title: '',
        url,
        publishedAt: null,
        summary: null,
        imageUrl: null,
      }),
    ),
  );

  return candidates.filter((candidate) => candidate.content.length > 120);
}

async function extractTwitterCandidates(): Promise<ArticleCandidate[]> {
  if (config.sources.twitterRssFeedUrls.length === 0) {
    return [];
  }

  const results = await Promise.allSettled(
    config.sources.twitterRssFeedUrls.map(async (feedUrl) => {
      const xml = await fetchText(feedUrl);
      const feed = await parser.parseString(xml);
      return (feed.items || [])
        .filter((item): item is Parser.Item & RssEntry => Boolean(item.title && item.link))
        .slice(0, 2)
        .map((item) => ({
          sourceName: feed.title ? `Twitter / ${feed.title}` : 'Twitter',
          title: item.title!,
          articleUrl: item.link!,
          publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : null,
          score: null,
          summary: cleanText(item.contentSnippet || item.content || ''),
          content: cleanText(item.content || item.contentSnippet || item.title || ''),
          imageUrl: item.enclosure?.url || null,
        }));
    }),
  );

  return results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
}

async function extractArticle(input: {
  sourceName: string;
  title: string;
  url: string;
  publishedAt: string | null;
  summary: string | null;
  imageUrl: string | null;
}): Promise<ArticleCandidate> {
  const html = await fetchText(input.url);
  const dom = new JSDOM(html, { url: input.url });
  const article = new Readability(dom.window.document).parse();

  const metaPublishedAt =
    dom.window.document.querySelector('meta[property="article:published_time"]')?.getAttribute('content') ||
    dom.window.document.querySelector('time')?.getAttribute('datetime') ||
    input.publishedAt;

  const metaImage =
    dom.window.document.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
    dom.window.document.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ||
    input.imageUrl;

  const content = cleanText(article?.textContent || '');
  const summary = cleanText(article?.excerpt || input.summary || '').slice(0, 280);
  const title = cleanText(article?.title || input.title || dom.window.document.title || 'AI 资讯');

  return {
    sourceName: input.sourceName,
    title,
    articleUrl: input.url,
    publishedAt: metaPublishedAt ? new Date(metaPublishedAt).toISOString() : null,
    score: null,
    summary: summary || null,
    content,
    imageUrl: metaImage || null,
  };
}

function scoreCandidate(candidate: ArticleCandidate) {
  let score = 50;
  const text = `${candidate.title} ${candidate.summary || ''} ${candidate.content.slice(0, 1200)}`.toLowerCase();
  const keywordHits = [
    'introducing',
    'launch',
    'released',
    'release',
    'preview',
    'api',
    'gpt',
    'claude',
    'gemini',
    'reasoning',
    'agent',
    'model',
    'open-source',
    'acquire',
    'security',
  ];

  for (const keyword of keywordHits) {
    if (text.includes(keyword)) {
      score += 3;
    }
  }

  if (candidate.publishedAt) {
    const hours = (Date.now() - new Date(candidate.publishedAt).getTime()) / 3_600_000;
    score += Math.max(0, 72 - hours) * 0.7;
  }

  if (candidate.content.length > 3000) {
    score += 6;
  } else if (candidate.content.length < 800) {
    score -= 8;
  }

  return Number(score.toFixed(2));
}

export async function fetchHotCandidates() {
  const results = await Promise.allSettled([
    parseRssCandidates('OpenAI', config.sources.openAiRssUrl, 4),
    parseRssCandidates('Gemini / Google AI', config.sources.googleAiRssUrl, 4),
    extractAnthropicCandidates(4),
    extractTwitterCandidates(),
  ]);

  const candidates = results.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));

  const normalized = candidates
    .map((candidate) => ({
      ...candidate,
      content: cleanText(candidate.content),
      summary: candidate.summary ? cleanText(candidate.summary) : null,
      score: scoreCandidate(candidate),
    }))
    .filter((candidate) => candidate.content.length > 120)
    .sort((left, right) => (right.score || 0) - (left.score || 0));

  if (normalized.length === 0) {
    throw new Error('没有抓取到可用的 AI 热点正文');
  }

  return normalized.slice(0, 12);
}
