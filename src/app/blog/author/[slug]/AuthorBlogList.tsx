'use client';

import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import BlogCard from '@/components/BlogCard';
import { fetchWebsiteBlogs, type WebsiteBlogItem } from '@/services/blogs.service';
import {
  getAuthorNameFromSlug,
  getWebsiteBlogAuthorName,
  slugifyAuthorName,
} from '@/lib/blog-author';

const BLOGS_PER_REQUEST = 100;
const INITIAL_PAGE_SIZE = 9;
const PAGE_SIZE = 10;

type AuthorBlogListProps = {
  authorSlug: string;
};

export default function AuthorBlogList({ authorSlug }: AuthorBlogListProps) {
  const normalizedAuthorSlug = slugifyAuthorName(authorSlug);
  const [blogs, setBlogs] = useState<WebsiteBlogItem[]>([]);
  const [authorName, setAuthorName] = useState(getAuthorNameFromSlug(normalizedAuthorSlug));
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    setPage(1);
    setSearchTerm('');

    async function loadAuthorBlogs() {
      setIsLoading(true);
      setError(null);

      try {
        const firstResponse = await fetchWebsiteBlogs(1, BLOGS_PER_REQUEST);
        const firstPage = firstResponse.data?.data ?? [];
        const metadata = firstResponse.data?.meta;
        const total = metadata?.total ?? firstPage.length;
        const totalPages = Math.max(
          1,
          metadata?.totalPages ?? Math.ceil(total / BLOGS_PER_REQUEST),
        );

        const remainingPages = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            fetchWebsiteBlogs(index + 2, BLOGS_PER_REQUEST),
          ),
        );
        const allBlogs = [
          ...firstPage,
          ...remainingPages.flatMap((response) => response.data?.data ?? []),
        ];
        const authorBlogs = allBlogs.filter(
          (blog) => slugifyAuthorName(getWebsiteBlogAuthorName(blog)) === normalizedAuthorSlug,
        );

        if (isMounted) {
          setBlogs(authorBlogs);
          setAuthorName(
            getWebsiteBlogAuthorName(authorBlogs[0]) || getAuthorNameFromSlug(normalizedAuthorSlug),
          );
        }
      } catch (loadError) {
        if (isMounted) {
          setBlogs([]);
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load this author’s articles right now.',
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadAuthorBlogs();

    return () => {
      isMounted = false;
    };
  }, [normalizedAuthorSlug]);

  const searchValue = searchTerm.trim().toLowerCase();
  const filteredBlogs = blogs.filter((blog) =>
    [
      blog.title,
      blog.excerpt,
      blog.seo?.metaDescription,
      blog.tags?.join(' '),
      getWebsiteBlogAuthorName(blog),
    ]
      .join(' ')
      .toLowerCase()
      .includes(searchValue),
  );
  const totalPages =
    filteredBlogs.length <= INITIAL_PAGE_SIZE
      ? 1
      : 1 + Math.ceil((filteredBlogs.length - INITIAL_PAGE_SIZE) / PAGE_SIZE);
  const pageBlogs =
    page === 1
      ? filteredBlogs.slice(0, INITIAL_PAGE_SIZE)
      : filteredBlogs.slice(
          INITIAL_PAGE_SIZE + (page - 2) * PAGE_SIZE,
          INITIAL_PAGE_SIZE + (page - 1) * PAGE_SIZE,
        );

  return (
    <main className="blog-author-archive">
      <div className="blogpage-container">
        <header className="blog-author-archive-header">
          <h1 className="blog-author-archive-title">More insights from {authorName}</h1>
        </header>

        <div className="blog-author-archive-controls">
          <Link href="/blog" className="blog-author-archive-back">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back</span>
          </Link>

          <form
            className="blogpage-searchbar blog-author-archive-search"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              type="search"
              aria-label={`Search ${authorName} articles`}
              placeholder="Search blogs, topics or authors"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
            />
            <button type="submit" aria-label="Search author articles">
              Search
            </button>
          </form>
        </div>

        {isLoading ? (
          <div className="blogpage-loading" role="status" aria-label="Loading author articles">
            <span className="blogpage-loader" aria-hidden="true" />
          </div>
        ) : null}

        {error ? <p className="blog-author-archive-status">{error}</p> : null}

        {!isLoading && !error ? (
          <div className="blogpage-grid">
            {pageBlogs.length === 0 ? (
              <p className="blog-author-archive-status">
                {searchValue
                  ? 'No articles match your search.'
                  : `No articles are available from ${authorName} yet.`}
              </p>
            ) : (
              pageBlogs.map((blog, index) => {
                const variant =
                  index % 3 === 0
                    ? 'animate-fade-in-left'
                    : index % 3 === 1
                      ? 'animate-fade-in'
                      : 'animate-fade-in-right';

                return (
                  <BlogCard key={String(blog.id)} blog={blog} index={index} variant={variant} />
                );
              })
            )}
          </div>
        ) : null}

        {!isLoading && !error && filteredBlogs.length > INITIAL_PAGE_SIZE ? (
          <div className="blogpage-pagination" aria-label="Author articles pagination">
            <button
              className="blogpage-page"
              type="button"
              aria-label="Previous page"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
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
              disabled={page >= totalPages}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
