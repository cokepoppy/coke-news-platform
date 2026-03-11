import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

function requiredIfMissing(name: string, value?: string) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function parseNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseCsv(value: string | undefined) {
  return (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const config = {
  port: parseNumber(process.env.PORT, 3001),
  runtimeDir: path.resolve(process.cwd(), 'runtime'),
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: parseNumber(process.env.MYSQL_PORT, 3406),
    user: process.env.MYSQL_USER || 'ai_news',
    password: process.env.MYSQL_PASSWORD || 'ai_news_pass',
    database: process.env.MYSQL_DATABASE || 'ai_news_ops',
  },
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  },
  wechat: {
    appId: process.env.WECHAT_APP_ID,
    appSecret: process.env.WECHAT_APP_SECRET,
    authorName: process.env.WECHAT_AUTHOR_NAME || 'AI马里奥的杂货铺',
    theme: process.env.WECHAT_THEME || 'grace',
    defaultCoverImageUrl:
      process.env.WECHAT_DEFAULT_COVER_IMAGE_URL ||
      'https://placehold.co/1200x675/png?text=AI+News',
  },
  sources: {
    openAiRssUrl: process.env.OPENAI_RSS_URL || 'https://openai.com/news/rss',
    googleAiRssUrl:
      process.env.GOOGLE_AI_RSS_URL || 'https://blog.google/innovation-and-ai/technology/ai/rss/',
    anthropicNewsUrl: process.env.ANTHROPIC_NEWS_URL || 'https://www.anthropic.com/news',
    twitterRssFeedUrls: parseCsv(process.env.TWITTER_RSS_FEED_URLS),
  },
};

export function ensureDeepSeekConfig() {
  return {
    apiKey: requiredIfMissing('DEEPSEEK_API_KEY', config.deepseek.apiKey),
    baseUrl: config.deepseek.baseUrl,
    model: config.deepseek.model,
  };
}

export function ensureWechatConfig() {
  return {
    appId: requiredIfMissing('WECHAT_APP_ID', config.wechat.appId),
    appSecret: requiredIfMissing('WECHAT_APP_SECRET', config.wechat.appSecret),
    authorName: config.wechat.authorName,
    theme: config.wechat.theme,
    defaultCoverImageUrl: config.wechat.defaultCoverImageUrl,
  };
}
