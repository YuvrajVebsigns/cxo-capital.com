'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLink, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import useScrollAnimation from '../../../hooks/useScrollAnimation';
import BlogCommentsPanel from '@/components/BlogCommentsPanel';
import {
  fetchWebsiteBlogBySlug,
  type WebsiteBlogContentBlock,
  type WebsiteBlogDetailItem,
} from '@/services/blogs.service';

const DEFAULT_BLOG_IMAGE = '/assets/blogs/blog-1.webp';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getValidImageUrl(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function getBlogImage(blog?: WebsiteBlogDetailItem | null): string {
  if (!blog) return DEFAULT_BLOG_IMAGE;

  const featureImage = blog.featureImage as unknown;

  // Case 1: featureImage is a direct URL string.
  const directImage = getValidImageUrl(featureImage);

  if (directImage) {
    return directImage;
  }

  // Case 2: featureImage is an object containing image variants.
  if (isObject(featureImage)) {
    const imageUrl =
      getValidImageUrl(featureImage['large']) ||
      getValidImageUrl(featureImage['medium']) ||
      getValidImageUrl(featureImage['original']) ||
      getValidImageUrl(featureImage['small']) ||
      getValidImageUrl(featureImage['thumbnail']) ||
      getValidImageUrl(featureImage['url']);

    if (imageUrl) {
      return imageUrl;
    }
  }

  // Case 3: API provides featureImageId with url and urlVariants.
  const featureImageId = (blog as unknown as Record<string, unknown>)['featureImageId'];

  if (isObject(featureImageId)) {
    const urlVariants = isObject(featureImageId['urlVariants'])
      ? featureImageId['urlVariants']
      : undefined;

    const imageUrl =
      getValidImageUrl(urlVariants?.['large']) ||
      getValidImageUrl(urlVariants?.['medium']) ||
      getValidImageUrl(featureImageId['url']) ||
      getValidImageUrl(urlVariants?.['small']) ||
      getValidImageUrl(urlVariants?.['thumbnail']);

    if (imageUrl) {
      return imageUrl;
    }
  }

  // Case 4: SEO image fallback.
  const seoImage = getValidImageUrl(blog.seo?.ogImage);

  if (seoImage) {
    return seoImage;
  }

  return DEFAULT_BLOG_IMAGE;
}

function getBlogCategory(blog?: WebsiteBlogDetailItem | null): string {
  return blog?.websites?.[0]?.name || blog?.tags?.[0] || 'Blog';
}

function getBlogContentBlocks(blog?: WebsiteBlogDetailItem | null): WebsiteBlogContentBlock[] {
  return Array.isArray(blog?.content?.blocks) ? blog.content.blocks : [];
}

function AnimatedBlock({
  children,
  className = '',
  animationClass = 'animate-fade-in',
  initialTransform = 'translateY(24px)',
}: {
  children: ReactNode;
  className?: string;
  animationClass?: string;
  initialTransform?: string;
}) {
  const ref = useScrollAnimation<HTMLDivElement>({
    animationClass,
    initialTransform,
  });

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

function formatPublishedDate(value?: string): string {
  if (!value) return '';

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function renderBlock(block: WebsiteBlogContentBlock | null | undefined, index: number) {
  if (!isObject(block)) return null;

  const key = typeof block.id === 'string' ? block.id : `${String(block.type ?? 'block')}-${index}`;

  const type = typeof block.type === 'string' ? block.type.toLowerCase() : '';

  const data = isObject(block.data) ? block.data : undefined;

  if (type === 'header') {
    const level = typeof data?.['level'] === 'number' ? data['level'] : 2;

    const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

    if (!text) return null;

    if (level <= 2) {
      return <h2 key={key}>{text}</h2>;
    }

    return <h3 key={key}>{text}</h3>;
  }

  if (type === 'paragraph') {
    const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

    if (!text) return null;

    return (
      <p
        key={key}
        style={{
          marginBottom: '18px',
          lineHeight: 1.8,
        }}
        dangerouslySetInnerHTML={{ __html: text }}
      />
    );
  }

  if (type === 'list') {
    const items = Array.isArray(data?.['items'])
      ? data['items'].filter((item): item is string => typeof item === 'string')
      : [];

    if (!items.length) return null;

    return (
      <ul key={key} className="overview-list">
        {items.map((item, itemIndex) => (
          <li key={`${key}-${itemIndex}`}>
            <strong>{item}</strong>
          </li>
        ))}
      </ul>
    );
  }

  if (type === 'image') {
    const file = isObject(data?.['file']) ? data['file'] : undefined;

    const url = getValidImageUrl(file?.['url']);

    if (!url) return null;

    const caption = typeof data?.['caption'] === 'string' ? data['caption'] : 'Blog image';

    return (
      <div key={key} style={{ margin: '24px 0' }}>
        <Image
          src={url}
          alt={caption}
          width={1200}
          height={675}
          unoptimized
          style={{
            width: '100%',
            height: 'auto',
            objectFit: 'contain',
          }}
          onError={(e) => {
            const img = e.currentTarget;

            if (!img.src.endsWith(DEFAULT_BLOG_IMAGE)) {
              img.src = DEFAULT_BLOG_IMAGE;
            }
          }}
        />

        {caption !== 'Blog image' && (
          <p style={{ marginTop: '8px', fontSize: '14px' }}>{caption}</p>
        )}
      </div>
    );
  }

  if (type === 'quote') {
    const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

    if (!text) return null;

    return (
      <blockquote
        key={key}
        style={{
          margin: '24px 0',
          paddingLeft: '18px',
          borderLeft: '3px solid #d11f26',
        }}
      >
        {text}
      </blockquote>
    );
  }

  if (type === 'delimiter') {
    return <hr key={key} style={{ margin: '24px 0' }} />;
  }

  return null;
}

export default function BlogDetailsPage() {
  const params = useParams<{ slug?: string | string[] }>();

  const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? '');

  const [blog, setBlog] = useState<WebsiteBlogDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadBlog() {
      if (!slug) {
        if (isMounted) {
          setError('Blog slug is missing.');
          setIsLoading(false);
        }

        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetchWebsiteBlogBySlug(slug);

        if (isMounted) {
          setBlog(response);
          setError(response ? null : 'Blog not found.');
        }
      } catch (fetchError) {
        if (isMounted) {
          setBlog(null);

          setError(fetchError instanceof Error ? fetchError.message : 'Failed to load blog');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBlog();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="blog-detail-page">
        <p
          style={{
            padding: '80px 20px',
            textAlign: 'center',
          }}
        >
          Loading blog...
        </p>
      </main>
    );
  }

  if (error || !blog) {
    return (
      <main className="not-found-page">
        <Image src="/assets/404.png" alt="Blog Not Found" width={700} height={500} />

        <h1>Blog Not Found</h1>

        <p>
          The article you&apos;re looking for may have been moved, removed, or is no longer
          available. Discover our latest blogs and stay informed with fresh insights.
        </p>

        <Link href="/blog" className="backbutton">
          <div className="backbutton-icon">
            <ArrowUpLeft size={18} />
          </div>

          <span>Back to Blog</span>
        </Link>
      </main>
    );
  }

  const displayTitle = blog.title || 'Blog';
  const displayCategory = getBlogCategory(blog);
  const displayDate = formatPublishedDate(blog.publishedAt);
  const displayImage = getBlogImage(blog);
  const contentBlocks = getBlogContentBlocks(blog);

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : '';

  function openExternal(url: string) {
    try {
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      // Ignore browser popup errors.
    }
  }

  function handleShareWhatsApp() {
    const waUrl = `https://web.whatsapp.com/send?text=${encodeURIComponent(
      `${displayTitle} ${shareUrl}`,
    )}`;

    openExternal(waUrl);
  }

  function handleShareFacebook() {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

    openExternal(fbUrl);
  }

  function handleShareTwitter() {
    const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      displayTitle,
    )}&url=${encodeURIComponent(shareUrl)}`;

    openExternal(twUrl);
  }

  function handleShareInstagram() {
    const igUrl = 'https://www.instagram.com/';

    openExternal(igUrl);
  }

  async function copyLinkToClipboard() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      // Ignore clipboard errors.
    }
  }

  return (
    <main className="blog-detail-page">
      <article className="blogpage-card blogpage-stacked">
        <AnimatedBlock
          className="blogpage-media"
          animationClass="animate-fade-in"
          initialTransform="translateY(28px)"
        >
          <Image
            src={displayImage}
            alt={displayTitle}
            fill
            priority
            className="blogpage-media-image"
            unoptimized
            onError={(e) => {
              const img = e.currentTarget;

              if (!img.src.endsWith(DEFAULT_BLOG_IMAGE)) {
                img.src = DEFAULT_BLOG_IMAGE;
              }
            }}
          />
        </AnimatedBlock>

        <div className="blogpage-body blog-detail-layout">
          <AnimatedBlock
            className="blogpage-content"
            animationClass="animate-fade-in-left"
            initialTransform="translateX(-24px)"
          >
            <div className="blogpage-meta">
              <span className="blogpage-category">{displayCategory}</span>
            </div>

            <h1 className="blogpage-title">{displayTitle}</h1>

            {displayDate && (
              <div className="blogpage-meta" style={{ marginBottom: '18px' }}>
                Published on {displayDate}
              </div>
            )}

            <div>{contentBlocks.map((block, index) => renderBlock(block, index))}</div>

            <AnimatedBlock
              className="blog-action-row"
              animationClass="animate-fade-in"
              initialTransform="translateY(18px)"
            >
              <Link href="/blog" className="backbutton">
                {/* <div className="backbutton-icon">
                  <ArrowUpLeft size={18} />
                </div> */}

                <span>Back to Blog</span>
                <div className="backbutton-icon">
                  <ArrowUpRight size={18} />
                </div>
              </Link>

              <div className="share-container">
                <button type="button" className="backbutton">
                  <span>Share Blog</span>
                  <div className="backbutton-icon">
                    <ArrowUpRight size={18} />
                  </div>
                </button>

                <div className="share-popup" role="group" aria-label="Share this blog">
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="share-option whatsapp"
                    aria-label="Share on WhatsApp"
                    title="WhatsApp"
                  >
                    <FaWhatsapp aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleShareFacebook}
                    className="share-option facebook"
                    aria-label="Share on Facebook"
                    title="Facebook"
                  >
                    <FaFacebookF aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleShareTwitter}
                    className="share-option twitter"
                    aria-label="Share on X"
                    title="X"
                  >
                    <FaXTwitter aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleShareInstagram}
                    className="share-option instagram"
                    aria-label="Open Instagram"
                    title="Instagram"
                  >
                    <FaInstagram aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={copyLinkToClipboard}
                    className="share-option copy"
                    aria-label="Copy blog link"
                    title="Copy link"
                  >
                    <FaLink aria-hidden="true" />
                  </button>
                </div>

                {copied && (
                  <span className="share-copied-message" role="status">
                    Link copied successfully!
                  </span>
                )}
              </div>
            </AnimatedBlock>
          </AnimatedBlock>

          <aside className="blog-comments-side-card">
            <h3 style={{ margin: '0 0 16px' }}>Comments</h3>

            {blog.id ? (
              <BlogCommentsPanel blogId={String(blog.id)} />
            ) : (
              <p>No comments available.</p>
            )}
          </aside>
        </div>
      </article>
    </main>
  );
}
