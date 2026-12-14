import { useEffect } from 'react';
import { SITE } from './config';

const SITE_BASE = (SITE.siteUrl || '').replace(/\/+$/, '');

const setMeta = (attribute, key, content) => {
  if (!content) return;

  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const toAbsolute = value => {
  try {
    return new URL(value, SITE_BASE || window.location.origin).href;
  } catch {
    return value;
  }
};

/**
 * 页面级 SEO / 分享元数据：title、description、canonical、Open Graph 与 Twitter Card。
 * index.html 里保留了一份静态兜底，爬虫拿到的是首页信息；浏览器端在这里更新为当前页面。
 */
export default function usePageMeta({ title, description, image, url } = {}) {
  useEffect(() => {
    const pageTitle = title || SITE.name;
    const pageDescription = description || SITE.homeSubtitle;
    const pageUrl = toAbsolute(url || window.location.pathname);
    const cover = toAbsolute(image || '/android-chrome-512x512.png');

    document.title = pageTitle;

    setMeta('name', 'description', pageDescription);
    setMeta('property', 'og:site_name', SITE.name);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', pageDescription);
    setMeta('property', 'og:url', pageUrl);
    setMeta('property', 'og:image', cover);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', pageTitle);
    setMeta('name', 'twitter:description', pageDescription);
    setMeta('name', 'twitter:image', cover);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = pageUrl;
  }, [title, description, image, url]);
}
