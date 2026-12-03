'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Heart, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import BlogCommentsPanel from '@/components/BlogCommentsPanel';
import {
  fetchWebsiteBlogs,
  submitWebsiteBlogLike,
  type WebsiteBlogItem,
} from '@/services/blogs.service';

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

function getBlogDescription(blog: WebsiteBlogItem): string {
  return blog.excerpt || blog.seo?.metaDescription || '';
}

/**
 * Supports both string and object-based featureImage API responses.
 */
function getBlogImage(blog: WebsiteBlogItem): string {
  const image = blog.featureImage as unknown;

  // API response: featureImage is a direct URL string.
  if (typeof image === 'string' && image.trim()) {
    return image;
  }

  // API response: featureImage contains multiple image sizes.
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

  // Fallback to SEO image.
  const seoImage = blog.seo?.ogImage;

  if (typeof seoImage === 'string' && seoImage.trim()) {
    return seoImage;
  }

  return DEFAULT_BLOG_IMAGE;
}

export default function BlogsSection() {
  const [blogs, setBlogs] = useState<WebsiteBlogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [likedBlogs, setLikedBlogs] = useState<Set<string>>(new Set());
  const [openCommentsBlogId, setOpenCommentsBlogId] = useState<string | null>(null);

  const blogRefs = [
    useScrollAnimation<HTMLAnchorElement>({
      animationClass: 'animate-fade-in-left',
      initialTransform: 'translateX(-40px)',
      threshold: 0.12,
      once: false,
    }),
    useScrollAnimation<HTMLAnchorElement>({
      animationClass: 'animate-fade-in',
      initialTransform: 'translateY(40px)',
      threshold: 0.12,
      once: false,
    }),
    useScrollAnimation<HTMLAnchorElement>({
      animationClass: 'animate-fade-in-right',
      initialTransform: 'translateX(40px)',
      threshold: 0.12,
      once: false,
    }),
  ];

  // Restore liked blogs from localStorage.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKED_KEY);

      if (!raw) return;

      const arr: unknown = JSON.parse(raw);

      if (Array.isArray(arr)) {
        setLikedBlogs(new Set(arr.map(String)));
      }
    } catch {
      setLikedBlogs(new Set());
    }
  }, []);

  // Save liked blog IDs.
  function saveLikedBlogs(next: Set<string>) {
    try {
      window.localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(next)));
    } catch {
      // Ignore localStorage errors.
    }
  }

  function addLikedBlog(id: string | number) {
    setLikedBlogs((prev) => {
      const next = new Set(prev);
      next.add(String(id));
      saveLikedBlogs(next);
      return next;
    });
  }

  function removeLikedBlog(id: string | number) {
    setLikedBlogs((prev) => {
      const next = new Set(prev);
      next.delete(String(id));
      saveLikedBlogs(next);
      return next;
    });
  }

  function getLikesCount(blog: WebsiteBlogItem): number {
    return typeof blog.engagement?.likes === 'number' ? Math.max(0, blog.engagement.likes) : 0;
  }

  function getCommentsCount(blog: WebsiteBlogItem): number {
    return typeof blog.engagement?.commentsCount === 'number' ? blog.engagement.commentsCount : 0;
  }

  // Handle blog like/unlike.
  async function handleLikeClick(e: MouseEvent<HTMLButtonElement>, blogId?: string) {
    e.stopPropagation();
    e.preventDefault();

    if (!blogId) return;

    const wasLiked = likedBlogs.has(String(blogId));

    // Unlike locally.
    if (wasLiked) {
      setBlogs((prev) =>
        prev.map((blog) =>
          String(blog.id) === String(blogId)
            ? {
                ...blog,
                engagement: {
                  ...blog.engagement,
                  likes: Math.max(0, (blog.engagement?.likes ?? 0) - 1),
                },
              }
            : blog,
        ),
      );

      removeLikedBlog(blogId);
      return;
    }

    // Optimistically update the like count.
    setBlogs((prev) =>
      prev.map((blog) =>
        String(blog.id) === String(blogId)
          ? {
              ...blog,
              engagement: {
                ...blog.engagement,
                likes: (blog.engagement?.likes ?? 0) + 1,
              },
            }
          : blog,
      ),
    );

    addLikedBlog(blogId);

    try {
      await submitWebsiteBlogLike(blogId);
    } catch {
      // Revert if the API request fails.
      setBlogs((prev) =>
        prev.map((blog) =>
          String(blog.id) === String(blogId)
            ? {
                ...blog,
                engagement: {
                  ...blog.engagement,
                  likes: Math.max(0, (blog.engagement?.likes ?? 1) - 1),
                },
              }
            : blog,
        ),
      );

      removeLikedBlog(blogId);
    }
  }

  // Toggle comments panel.
  function handleCommentToggle(e: MouseEvent<HTMLButtonElement>, blogId?: string) {
    e.stopPropagation();
    e.preventDefault();

    if (!blogId) return;

    setOpenCommentsBlogId((current) => (current === String(blogId) ? null : String(blogId)));
  }

  // Fetch blogs from API.
  useEffect(() => {
    let isMounted = true;

    async function loadBlogs() {
      try {
        const response = await fetchWebsiteBlogs(1, 3);

        if (isMounted) {
          setBlogs(response.data?.data?.slice(0, 3) ?? []);
        }
      } catch (error) {
        // console.error('Failed to load blogs:', error);

        if (isMounted) {
          setBlogs([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBlogs();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="blogs-section">
      <div className="blogs-container">
        <div className="blogs-heading">
          <span className="blogs-subtitle">
            <Image
              src="/assets/icon.png"
              alt="Blogs"
              width={20}
              height={20}
              className="expertise-label-icon"
            />
            <span className="blogs-subtitle-text">BLOGS</span>
          </span>
        </div>

        <div className="blogs-grid">
          {!isLoading && blogs.length === 0 && (
            <div
              className="blogpage-card"
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
              }}
            >
              <p>No blogs found right now.</p>
            </div>
          )}

          {blogs.map((blog, index) => {
            const blogId = String(blog.id);
            const liked = likedBlogs.has(blogId);
            const imageUrl = getBlogImage(blog);
            const description = getBlogDescription(blog);

            return (
              <Link
                href={`/blog/${blog.slug}`}
                className="blogpage-card"
                key={blogId}
                ref={blogRefs[index]}
              >
                <div className="blogpage-image-wrap">
                  <Image
                    src={imageUrl}
                    alt={blog.title || 'Blog image'}
                    width={420}
                    height={260}
                    className="blogpage-image"
                    unoptimized
                    onError={(e) => {
                      const img = e.currentTarget;

                      if (img.src.endsWith(DEFAULT_BLOG_IMAGE)) return;

                      img.src = DEFAULT_BLOG_IMAGE;
                    }}
                  />
                </div>

                <div className="blogpage-content">
                  <h4 className="blogpage-heading blogpage-heading-fixed">{blog.title}</h4>

                  <p className="blogpage-author">
                    By <span>{getBlogAuthor(blog)}</span>
                  </p>

                  {description && <p className="blogpage-description">{description}</p>}

                  <div className="blogpage-footer">
                    <span className="blogpage-readmore">
                      Read More
                      <span className="blogpage-arrow" aria-hidden="true">
                        <ArrowUpRight size={12} />
                      </span>
                    </span>

                    <span className="blogpage-engagement" aria-label="Blog engagement">
                      <button
                        type="button"
                        className={`blogpage-engagement-item ${liked ? 'liked' : ''}`}
                        aria-label={`${getLikesCount(blog)} likes`}
                        onClick={(e) => handleLikeClick(e, blogId)}
                        style={liked ? { color: '#e53935' } : undefined}
                      >
                        <Heart size={14} fill={liked ? '#e53935' : 'none'} />
                        <span>{getLikesCount(blog)}</span>
                      </button>

                      <button
                        type="button"
                        className="blogpage-engagement-item"
                        aria-label={`${getCommentsCount(blog)} comments`}
                        onClick={(e) => handleCommentToggle(e, blogId)}
                      >
                        <MessageCircle size={14} />
                        <span>{getCommentsCount(blog)}</span>
                      </button>
                    </span>
                  </div>

                  {openCommentsBlogId === blogId && <BlogCommentsPanel blogId={blogId} />}
                </div>
              </Link>
            );
          })}
        </div>

        <div className="blogs-more">
          <Link href="/blog" className="blogs-more-btn">
            <span>More Blogs</span>

            <span className="blogs-more-icon">
              <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
