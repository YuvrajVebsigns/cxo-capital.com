'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import BlogCard from '@/components/BlogCard';
import { fetchWebsiteBlogs, type WebsiteBlogItem } from '@/services/blogs.service';

function getBlogCategory(blog: WebsiteBlogItem): string {
  return blog.websites?.[0]?.name || blog.tags?.[0] || 'Blog';
}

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

export default function BlogPage() {
  const [blogs, setBlogs] = useState<WebsiteBlogItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const limit = 10;
  const CLIENT_PAGINATION_THRESHOLD = 200;

  const heroMediaRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-right',
    initialTransform: 'translateX(40px)',
    threshold: 0.12,
    once: false,
  });

  const heroContentRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.12,
    once: false,
  });

  const filteredCards = blogs.filter((blog) => {
    const searchValue = searchTerm.trim().toLowerCase();

    if (!searchValue) return true;

    return [blog.title, getBlogCategory(blog), getBlogAuthor(blog), getBlogDescription(blog)]
      .join(' ')
      .toLowerCase()
      .includes(searchValue);
  });

  useEffect(() => {
    let isMounted = true;

    async function loadBlogs() {
      setIsLoading(true);
      setError(null);
      setStatusMessage('');

      try {
        const firstResp = await fetchWebsiteBlogs(1, Math.max(10, limit), searchTerm);

        if (!isMounted) return;

        const total = firstResp.data?.meta?.total ?? firstResp.data?.data?.length ?? 0;

        if (total > 0 && total <= CLIENT_PAGINATION_THRESHOLD) {
          const allResp = await fetchWebsiteBlogs(1, total, searchTerm);

          if (!isMounted) return;

          const allItems = allResp.data?.data ?? [];

          const pages = total <= 9 ? 1 : 1 + Math.ceil((total - 9) / 10);

          setTotalPages(pages);

          const pageItems =
            page === 1
              ? allItems.slice(0, 9)
              : allItems.slice(9 + (page - 2) * 10, 9 + (page - 2) * 10 + 10);

          setBlogs(pageItems);
        } else {
          const resp = await fetchWebsiteBlogs(page, limit, searchTerm);

          if (!isMounted) return;

          const items = resp.data?.data ?? [];

          setBlogs(items);

          const meta = resp.data?.meta;

          setTotalPages(
            meta?.totalPages ?? Math.max(1, Math.ceil((meta?.total ?? items.length) / limit)),
          );
        }
      } catch (fetchError) {
        if (isMounted) {
          setBlogs([]);

          setError(fetchError instanceof Error ? fetchError.message : 'Failed to load blogs');

          setStatusMessage('Backend connection failed. Check token/domain/CORS.');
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
  }, [page, searchTerm]);

  return (
    <>
      <section className="blog-hero">
        <div className="blog-hero-media" ref={heroMediaRef}>
          {/* <Image
            src="/assets/blogs/blog-1.webp"
            alt="Read Blog"
            fill
            priority
            className="blog-hero-image"
          /> */}

          <Image
            src="/assets/home/new-banner2.webp"
            alt="Explore Blog Insights"
            fill
            priority
            className="blog-hero-image"
          />
        </div>

        <div className="blog-hero-content" ref={heroContentRef}>
          {/* <h1>Explore Insights</h1> */}

          <div className="blog-breadcrumb">
            <Link href="/" className="blog-breadcrumb-home">
              <Image
                src="/assets/home/home.png"
                alt="Home"
                width={28}
                height={38}
                className="blog-home-icon"
              />
              <span>Home</span>
            </Link>

            <span>&gt;</span>

            <p>Blog</p>
          </div>
        </div>
      </section>

      <br />

      <section className="blogpage-section">
        <div className="blogpage-container">
          <form className="blogpage-searchbar" onSubmit={(event) => event.preventDefault()}>
            <input
              type="text"
              placeholder="Search blogs, topics or authors"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
            />

            <button type="submit" aria-label="Search blog">
              Search
            </button>
          </form>

          <br />
          <br />

          {isLoading && (
            <div className="blogpage-loading" role="status" aria-label="Loading blogs">
              <span className="blogpage-loader" aria-hidden="true" />
            </div>
          )}

          {!isLoading && error && <p>{error}</p>}

          {!isLoading && !error && statusMessage && (
            <p
              style={{
                marginBottom: '16px',
                opacity: 0.75,
              }}
            >
              {statusMessage}
            </p>
          )}

          <div className="blogpage-grid">
            {!isLoading && !error && filteredCards.length === 0 && (
              <div
                className="blogpage-card"
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                }}
              >
                <p>No blogs found.</p>
              </div>
            )}

            {filteredCards.map((blog, index) => {
              const variant =
                index % 3 === 0
                  ? 'animate-fade-in-left'
                  : index % 3 === 1
                    ? 'animate-fade-in'
                    : 'animate-fade-in-right';

              return <BlogCard key={String(blog.id)} blog={blog} index={index} variant={variant} />;
            })}
          </div>

          <div className="blogpage-pagination" aria-label="Blog pagination">
            <button
              className="blogpage-page"
              type="button"
              aria-label="Previous page"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={isLoading || page <= 1}
            >
              <ChevronLeft size={14} />
            </button>

            <button className="blogpage-page blogpage-page-active" type="button" disabled>
              {String(page).padStart(2, '0')}
            </button>

            <button
              className="blogpage-page blogpage-page-arrow"
              type="button"
              aria-label="Next page"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={isLoading || page >= totalPages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
