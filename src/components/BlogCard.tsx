'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { submitWebsiteBlogLike, type WebsiteBlogItem } from '@/services/blogs.service';

const LIKED_KEY = 'likedBlogs';
const DEFAULT_BLOG_IMAGE = '/assets/blogs/blog-1.png';

function getBlogAuthor(blog: WebsiteBlogItem): string {
  return (
    blog.author?.name?.trim() ||
    blog.author?.fullName?.trim() ||
    blog.authorName?.trim() ||
    'CORE Media Team'
  );
}

function getBlogImage(blog: WebsiteBlogItem): string {
  const image = blog.featureImage as unknown;

  if (typeof image === 'string' && image.trim()) {
    return image;
  }

  if (image && typeof image === 'object') {
    const imageData = image as Record<string, unknown>;
    const imageUrl = [
      imageData['original'],
      imageData['large'],
      imageData['medium'],
      imageData['small'],
      imageData['thumbnail'],
    ].find(
      (candidate): candidate is string =>
        typeof candidate === 'string' && Boolean(candidate.trim()),
    );

    if (imageUrl) {
      return imageUrl.trim();
    }
  }

  const seoImage = blog.seo?.ogImage;
  return typeof seoImage === 'string' && seoImage.trim() ? seoImage : DEFAULT_BLOG_IMAGE;
}

function getBlogDescription(blog: WebsiteBlogItem): string {
  return blog.excerpt || blog.seo?.metaDescription || '';
}

function readLikedSet(): Set<string> {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(LIKED_KEY) : null;

    if (!raw) return new Set();

    const arr: unknown = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function markBlogLiked(id: string | number) {
  try {
    const set = readLikedSet();
    set.add(String(id));
    window.localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore localStorage errors.
  }
}

function removeBlogLiked(id: string | number) {
  try {
    const set = readLikedSet();
    set.delete(String(id));
    window.localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore localStorage errors.
  }
}

function isBlogLiked(id?: string | number): boolean {
  return id === undefined || id === null ? false : readLikedSet().has(String(id));
}

type BlogCardProps = {
  blog: WebsiteBlogItem;
  index: number;
  variant?: string;
};

export default function BlogCard({ blog, index, variant = 'animate-fade-in' }: BlogCardProps) {
  const likesCount =
    typeof blog.engagement?.likes === 'number' ? Math.max(0, blog.engagement.likes) : 0;
  const commentsCount =
    typeof blog.engagement?.commentsCount === 'number' ? blog.engagement.commentsCount : 0;
  const [localLikes, setLocalLikes] = useState(likesCount);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(isBlogLiked(blog.id));
    setLocalLikes(likesCount);
  }, [blog.id, likesCount]);

  async function handleLikeClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();

    if (liked) {
      setLiked(false);
      setLocalLikes((count) => Math.max(0, count - 1));
      removeBlogLiked(blog.id);
      return;
    }

    setLiked(true);
    setLocalLikes((count) => count + 1);

    try {
      await submitWebsiteBlogLike(blog.id);
      markBlogLiked(blog.id);
    } catch {
      setLiked(false);
      setLocalLikes((count) => Math.max(0, count - 1));
      removeBlogLiked(blog.id);
    }
  }

  const initialTransform = variant.includes('left')
    ? 'translateX(-40px)'
    : variant.includes('right')
      ? 'translateX(40px)'
      : 'translateY(40px)';
  const ref = useScrollAnimation<HTMLDivElement>({
    animationClass: variant,
    initialTransform,
    threshold: 0.12,
    once: false,
  });
  const imageUrl = getBlogImage(blog);
  const description = getBlogDescription(blog);
  const author = getBlogAuthor(blog);

  return (
    <article ref={ref} className="blogpage-card" style={{ transitionDelay: `${index * 60}ms` }}>
      <div className="blogpage-image-wrap">
        <Image
          src={imageUrl}
          alt={blog.title || 'Blog image'}
          width={420}
          height={260}
          className="blogpage-image"
          unoptimized
          onError={(event) => {
            const image = event.currentTarget;

            if (!image.src.endsWith(DEFAULT_BLOG_IMAGE)) {
              image.src = DEFAULT_BLOG_IMAGE;
            }
          }}
        />
      </div>

      <div className="blogpage-content">
        <h4 className="blogpage-heading blogpage-heading-fixed">{blog.title}</h4>

        <p className="blogpage-author">
          By <span>{author}</span>
        </p>

        {description && <p className="blogpage-description">{description}</p>}

        <div className="blogpage-footer">
          <Link href={`/blog/${blog.slug}`} className="blogpage-readmore">
            Read More
            <span className="blogpage-arrow">
              <ArrowUpRight size={12} />
            </span>
          </Link>

          <span className="blogpage-engagement" aria-label="Blog engagement">
            <button
              type="button"
              className={`blogpage-engagement-item ${liked ? 'liked' : ''}`}
              aria-label={`${localLikes} likes`}
              onClick={handleLikeClick}
              style={liked ? { color: '#e53935' } : undefined}
            >
              <Heart size={14} fill={liked ? '#e53935' : 'none'} />
              <span>{localLikes}</span>
            </button>

            <span className="blogpage-engagement-item" aria-label={`${commentsCount} comments`}>
              <MessageCircle size={15} />
              <span>{commentsCount}</span>
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
