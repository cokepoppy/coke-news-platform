import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureWechatConfig } from '../config.js';

interface UploadResult {
  media_id: string;
  url?: string;
  errcode?: number;
  errmsg?: string;
}

interface DraftResult {
  media_id?: string;
  errcode?: number;
  errmsg?: string;
}

function extensionFromContentType(contentType: string | null) {
  const normalized = (contentType || '').toLowerCase();
  if (normalized.includes('jpeg') || normalized.includes('jpg')) return '.jpg';
  if (normalized.includes('gif')) return '.gif';
  if (normalized.includes('webp')) return '.webp';
  return '.png';
}

async function fetchAccessToken(appId: string, appSecret: string) {
  const url = new URL('https://api.weixin.qq.com/cgi-bin/token');
  url.searchParams.set('grant_type', 'client_credential');
  url.searchParams.set('appid', appId);
  url.searchParams.set('secret', appSecret);

  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) {
    throw new Error(`获取微信 access_token 失败：${response.status}`);
  }

  const data = (await response.json()) as {
    access_token?: string;
    errcode?: number;
    errmsg?: string;
  };

  if (data.errcode || !data.access_token) {
    throw new Error(`获取微信 access_token 失败：${data.errmsg || data.errcode}`);
  }

  return data.access_token;
}

async function resolveImageBuffer(imagePathOrUrl: string, baseDir: string) {
  if (/^https?:\/\//i.test(imagePathOrUrl)) {
    const response = await fetch(imagePathOrUrl, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) {
      throw new Error(`下载图片失败：${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/png';
    const rawName = path.basename(new URL(imagePathOrUrl).pathname) || 'image';
    const filename = path.extname(rawName) ? rawName : `${rawName}${extensionFromContentType(contentType)}`;
    return {
      buffer: Buffer.from(arrayBuffer),
      filename,
      contentType,
    };
  }

  const absolutePath = path.isAbsolute(imagePathOrUrl)
    ? imagePathOrUrl
    : path.resolve(baseDir, imagePathOrUrl);

  const buffer = await fs.readFile(absolutePath);
  const ext = path.extname(absolutePath).toLowerCase();
  const contentType =
    ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.gif'
        ? 'image/gif'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/png';

  return {
    buffer,
    filename: path.basename(absolutePath),
    contentType,
  };
}

async function uploadPermanentImage(accessToken: string, imagePathOrUrl: string, baseDir: string) {
  const { buffer, filename, contentType } = await resolveImageBuffer(imagePathOrUrl, baseDir);
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: contentType }), filename);

  const response = await fetch(
    `https://api.weixin.qq.com/cgi-bin/material/add_material?access_token=${accessToken}&type=image`,
    {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(30_000),
    },
  );

  const data = (await response.json()) as UploadResult;
  if (data.errcode && data.errcode !== 0) {
    throw new Error(`上传微信图片素材失败：${data.errmsg}`);
  }

  return data;
}

async function uploadImagesInHtml(htmlContent: string, accessToken: string, baseDir: string) {
  const matches = [...htmlContent.matchAll(/<img[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi)];
  let nextHtml = htmlContent;

  for (const match of matches) {
    const originalTag = match[0];
    const imageUrl = match[1];
    if (!imageUrl || imageUrl.startsWith('https://mmbiz.qpic.cn')) {
      continue;
    }

    const upload = await uploadPermanentImage(accessToken, imageUrl, baseDir);
    if (!upload.url) {
      continue;
    }

    nextHtml = nextHtml.replace(originalTag, originalTag.replace(imageUrl, upload.url));
  }

  return nextHtml;
}

export async function publishWechatDraft(input: {
  title: string;
  summary: string;
  htmlContent: string;
  coverImageUrl: string;
  sourceUrl: string;
  baseDir: string;
}) {
  const wechat = ensureWechatConfig();
  const accessToken = await fetchAccessToken(wechat.appId, wechat.appSecret);
  const uploadedHtml = await uploadImagesInHtml(input.htmlContent, accessToken, input.baseDir);
  const cover = await uploadPermanentImage(accessToken, input.coverImageUrl, input.baseDir);

  const response = await fetch(
    `https://api.weixin.qq.com/cgi-bin/draft/add?access_token=${accessToken}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        articles: [
          {
            article_type: 'news',
            title: input.title,
            author: wechat.authorName,
            digest: input.summary.slice(0, 120),
            content: uploadedHtml,
            content_source_url: input.sourceUrl,
            thumb_media_id: cover.media_id,
            need_open_comment: 1,
            only_fans_can_comment: 0,
          },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
    },
  );

  const data = (await response.json()) as DraftResult;
  if (data.errcode && data.errcode !== 0) {
    throw new Error(`推送微信草稿箱失败：${data.errmsg}`);
  }

  if (!data.media_id) {
    throw new Error('微信草稿箱返回缺少 media_id');
  }

  return {
    mediaId: data.media_id,
    thumbMediaId: cover.media_id,
    uploadedHtml,
  };
}
