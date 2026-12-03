// 'use client';

// import Image from 'next/image';
// import Link from 'next/link';
// import { useParams } from 'next/navigation';
// import { ArrowUpLeft, ArrowUpRight, CalendarDays, X } from 'lucide-react';
// import {
//   FaFacebookF,
//   FaInstagram,
//   FaLink,
//   FaLinkedinIn,
//   FaWhatsapp,
//   FaXTwitter,
// } from 'react-icons/fa6';
// import { useEffect, useRef, useState } from 'react';
// import type { ReactNode } from 'react';
// import useScrollAnimation from '../../../hooks/useScrollAnimation';
// import BlogCommentsPanel from '@/components/BlogCommentsPanel';
// import {
//   fetchWebsiteBlogs,
//   fetchWebsiteBlogBySlug,
//   type WebsiteBlogContentBlock,
//   type WebsiteBlogDetailItem,
//   type WebsiteBlogItem,
// } from '@/services/blogs.service';

// const DEFAULT_BLOG_IMAGE = '/assets/blogs/blog-1.webp';

// function isObject(value: unknown): value is Record<string, unknown> {
//   return typeof value === 'object' && value !== null && !Array.isArray(value);
// }

// function getValidImageUrl(value: unknown): string | null {
//   return typeof value === 'string' && value.trim() ? value.trim() : null;
// }

// function getBlogImage(blog?: WebsiteBlogDetailItem | null): string {
//   if (!blog) return DEFAULT_BLOG_IMAGE;

//   const featureImage = blog.featureImage as unknown;

//   // Case 1: featureImage is a direct URL string.
//   const directImage = getValidImageUrl(featureImage);

//   if (directImage) {
//     return directImage;
//   }

//   // Case 2: featureImage is an object containing image variants.
//   if (isObject(featureImage)) {
//     const imageUrl =
//       getValidImageUrl(featureImage['large']) ||
//       getValidImageUrl(featureImage['medium']) ||
//       getValidImageUrl(featureImage['original']) ||
//       getValidImageUrl(featureImage['small']) ||
//       getValidImageUrl(featureImage['thumbnail']) ||
//       getValidImageUrl(featureImage['url']);

//     if (imageUrl) {
//       return imageUrl;
//     }
//   }

//   // Case 3: API provides featureImageId with url and urlVariants.
//   const featureImageId = (blog as unknown as Record<string, unknown>)['featureImageId'];

//   if (isObject(featureImageId)) {
//     const urlVariants = isObject(featureImageId['urlVariants'])
//       ? featureImageId['urlVariants']
//       : undefined;

//     const imageUrl =
//       getValidImageUrl(urlVariants?.['large']) ||
//       getValidImageUrl(urlVariants?.['medium']) ||
//       getValidImageUrl(featureImageId['url']) ||
//       getValidImageUrl(urlVariants?.['small']) ||
//       getValidImageUrl(urlVariants?.['thumbnail']);

//     if (imageUrl) {
//       return imageUrl;
//     }
//   }

//   // Case 4: SEO image fallback.
//   const seoImage = getValidImageUrl(blog.seo?.ogImage);

//   if (seoImage) {
//     return seoImage;
//   }

//   return DEFAULT_BLOG_IMAGE;
// }

// function getBlogCategory(blog?: WebsiteBlogDetailItem | null): string {
//   return blog?.websites?.[0]?.name || blog?.tags?.[0] || 'Blog';
// }

// function getBlogAuthor(blog?: WebsiteBlogDetailItem | null): string {
//   return blog?.author?.name || blog?.author?.fullName || blog?.authorName || '';
// }

// function getBlogContentBlocks(blog?: WebsiteBlogDetailItem | null): WebsiteBlogContentBlock[] {
//   return Array.isArray(blog?.content?.blocks) ? blog.content.blocks : [];
// }

// function AnimatedBlock({
//   children,
//   className = '',
//   animationClass = 'animate-fade-in',
//   initialTransform = 'translateY(24px)',
// }: {
//   children: ReactNode;
//   className?: string;
//   animationClass?: string;
//   initialTransform?: string;
// }) {
//   const ref = useScrollAnimation<HTMLDivElement>({
//     animationClass,
//     initialTransform,
//   });

//   return (
//     <div ref={ref} className={className}>
//       {children}
//     </div>
//   );
// }

// function formatPublishedDate(value?: string): string {
//   if (!value) return '';

//   const parsed = new Date(value);

//   if (Number.isNaN(parsed.getTime())) return '';

//   return parsed.toLocaleDateString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric',
//   });
// }

// function formatInsightDate(value?: string): string {
//   if (!value) return '';

//   const parsed = new Date(value);

//   if (Number.isNaN(parsed.getTime())) return '';

//   return parsed.toLocaleDateString('en-US', {
//     month: 'short',
//     day: 'numeric',
//     year: 'numeric',
//   });
// }

// function renderBlock(block: WebsiteBlogContentBlock | null | undefined, index: number) {
//   if (!isObject(block)) return null;

//   const key = typeof block.id === 'string' ? block.id : `${String(block.type ?? 'block')}-${index}`;

//   const type = typeof block.type === 'string' ? block.type.toLowerCase() : '';

//   const data = isObject(block.data) ? block.data : undefined;

//   if (type === 'header') {
//     const level = typeof data?.['level'] === 'number' ? data['level'] : 2;

//     const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

//     if (!text) return null;

//     if (level <= 2) {
//       return <h2 key={key}>{text}</h2>;
//     }

//     return <h3 key={key}>{text}</h3>;
//   }

//   if (type === 'paragraph') {
//     const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

//     if (!text) return null;

//     return (
//       <p
//         key={key}
//         style={{
//           marginBottom: '18px',
//           lineHeight: 1.8,
//         }}
//         dangerouslySetInnerHTML={{ __html: text }}
//       />
//     );
//   }

//   if (type === 'list') {
//     const items = Array.isArray(data?.['items'])
//       ? data['items'].filter((item): item is string => typeof item === 'string')
//       : [];

//     if (!items.length) return null;

//     return (
//       <ul key={key} className="overview-list">
//         {items.map((item, itemIndex) => (
//           <li key={`${key}-${itemIndex}`}>
//             <strong>{item}</strong>
//           </li>
//         ))}
//       </ul>
//     );
//   }

//   if (type === 'image') {
//     const file = isObject(data?.['file']) ? data['file'] : undefined;

//     const url = getValidImageUrl(file?.['url']);

//     if (!url) return null;

//     const caption = typeof data?.['caption'] === 'string' ? data['caption'] : 'Blog image';

//     return (
//       <div key={key} style={{ margin: '24px 0' }}>
//         <Image
//           src={url}
//           alt={caption}
//           width={1200}
//           height={675}
//           unoptimized
//           style={{
//             width: '100%',
//             height: 'auto',
//             objectFit: 'contain',
//           }}
//           onError={(e) => {
//             const img = e.currentTarget;

//             if (!img.src.endsWith(DEFAULT_BLOG_IMAGE)) {
//               img.src = DEFAULT_BLOG_IMAGE;
//             }
//           }}
//         />

//         {caption !== 'Blog image' && (
//           <p style={{ marginTop: '8px', fontSize: '14px' }}>{caption}</p>
//         )}
//       </div>
//     );
//   }

//   if (type === 'quote') {
//     const text = typeof data?.['text'] === 'string' ? data['text'].trim() : '';

//     if (!text) return null;

//     return (
//       <blockquote
//         key={key}
//         style={{
//           margin: '24px 0',
//           paddingLeft: '18px',
//           borderLeft: '3px solid #d11f26',
//         }}
//       >
//         {text}
//       </blockquote>
//     );
//   }

//   if (type === 'delimiter') {
//     return <hr key={key} style={{ margin: '24px 0' }} />;
//   }

//   return null;
// }

// export default function BlogDetailsPage() {
//   const params = useParams<{ slug?: string | string[] }>();

//   const slug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug ?? '');

//   const [blog, setBlog] = useState<WebsiteBlogDetailItem | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [copied, setCopied] = useState(false);
//   const [isAuthorDrawerOpen, setIsAuthorDrawerOpen] = useState(false);
//   const [authorInsights, setAuthorInsights] = useState<WebsiteBlogItem[]>([]);
//   const [isLoadingAuthorInsights, setIsLoadingAuthorInsights] = useState(false);
//   const [authorInsightsError, setAuthorInsightsError] = useState<string | null>(null);
//   const authorInsightsRequestRef = useRef(false);
//   const authorInsightsLoadedRef = useRef(false);
//   const authorInsightsRequestIdRef = useRef(0);

//   useEffect(() => {
//     authorInsightsRequestIdRef.current += 1;
//     setIsAuthorDrawerOpen(false);
//     setAuthorInsights([]);
//     setAuthorInsightsError(null);
//     setIsLoadingAuthorInsights(false);
//     authorInsightsLoadedRef.current = false;
//     authorInsightsRequestRef.current = false;

//     return () => {
//       authorInsightsRequestIdRef.current += 1;
//     };
//   }, [slug]);

//   useEffect(() => {
//     if (!isAuthorDrawerOpen) return;

//     const previousOverflow = document.body.style.overflow;
//     document.body.style.overflow = 'hidden';

//     function handleKeyDown(event: KeyboardEvent) {
//       if (event.key === 'Escape') {
//         setIsAuthorDrawerOpen(false);
//       }
//     }

//     window.addEventListener('keydown', handleKeyDown);

//     return () => {
//       document.body.style.overflow = previousOverflow;
//       window.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [isAuthorDrawerOpen]);

//   useEffect(() => {
//     let isMounted = true;

//     async function loadBlog() {
//       if (!slug) {
//         if (isMounted) {
//           setError('Blog slug is missing.');
//           setIsLoading(false);
//         }

//         return;
//       }

//       setIsLoading(true);
//       setError(null);

//       try {
//         const response = await fetchWebsiteBlogBySlug(slug);

//         if (isMounted) {
//           setBlog(response);
//           setError(response ? null : 'Blog not found.');
//         }
//       } catch (fetchError) {
//         if (isMounted) {
//           setBlog(null);

//           setError(fetchError instanceof Error ? fetchError.message : 'Failed to load blog');
//         }
//       } finally {
//         if (isMounted) {
//           setIsLoading(false);
//         }
//       }
//     }

//     loadBlog();

//     return () => {
//       isMounted = false;
//     };
//   }, [slug]);

//   if (isLoading) {
//     return (
//       <main className="blog-detail-page">
//         <p
//           style={{
//             padding: '80px 20px',
//             textAlign: 'center',
//           }}
//         >
//           Loading blog...
//         </p>
//       </main>
//     );
//   }

//   if (error || !blog) {
//     return (
//       <main className="not-found-page">
//         <Image src="/assets/404.png" alt="Blog Not Found" width={700} height={500} />

//         <h1>Blog Not Found</h1>

//         <p>
//           The article you&apos;re looking for may have been moved, removed, or is no longer
//           available. Discover our latest blogs and stay informed with fresh insights.
//         </p>

//         <Link href="/blog" className="backbutton">
//           <div className="backbutton-icon">
//             <ArrowUpLeft size={18} />
//           </div>

//           <span>Back to Blog</span>
//         </Link>
//       </main>
//     );
//   }

//   const displayTitle = blog.title || 'Blog';
//   const displayCategory = getBlogCategory(blog);
//   const displayAuthor = getBlogAuthor(blog);
//   const displayDate = formatPublishedDate(blog.publishedAt);
//   const displayImage = getBlogImage(blog);
//   const contentBlocks = getBlogContentBlocks(blog);
//   const authorCompany = blog.author?.company;
//   const authorAffiliation = [
//     authorCompany?.designation,
//     authorCompany?.name ? `at ${authorCompany.name}` : '',
//   ]
//     .filter(Boolean)
//     .join(' ');
//   const authorProfileImage = getValidImageUrl(blog.author?.profileImage);
//   const linkedinUrl = blog.author?.socialLinks?.linkedin;
//   const safeLinkedinUrl = linkedinUrl && /^https?:\/\//i.test(linkedinUrl) ? linkedinUrl : null;

//   const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : '';

//   async function openAuthorDrawer() {
//     setIsAuthorDrawerOpen(true);

//     if (authorInsightsLoadedRef.current || authorInsightsRequestRef.current) return;

//     authorInsightsRequestRef.current = true;
//     const requestId = ++authorInsightsRequestIdRef.current;
//     setIsLoadingAuthorInsights(true);
//     setAuthorInsightsError(null);

//     try {
//       const response = await fetchWebsiteBlogs(1, 50);
//       if (requestId !== authorInsightsRequestIdRef.current) return;

//       const currentAuthorId = blog.author?.id;
//       const normalizedAuthorName = displayAuthor.trim().toLowerCase();
//       const latestInsights = (response.data?.data ?? [])
//         .filter((item) => {
//           if (String(item.id) === String(blog.id) || !item.slug) return false;

//           if (currentAuthorId && item.author?.id) {
//             return String(item.author.id) === String(currentAuthorId);
//           }

//           return getBlogAuthor(item).trim().toLowerCase() === normalizedAuthorName;
//         })
//         .sort((first, second) => {
//           const firstDate = Date.parse(first.publishedAt ?? '');
//           const secondDate = Date.parse(second.publishedAt ?? '');

//           return (
//             (Number.isNaN(secondDate) ? 0 : secondDate) - (Number.isNaN(firstDate) ? 0 : firstDate)
//           );
//         })
//         .slice(0, 3);

//       setAuthorInsights(latestInsights);
//       authorInsightsLoadedRef.current = true;
//     } catch (insightsError) {
//       if (requestId === authorInsightsRequestIdRef.current) {
//         setAuthorInsightsError(
//           insightsError instanceof Error ? insightsError.message : 'Unable to load author posts.',
//         );
//       }
//     } finally {
//       if (requestId === authorInsightsRequestIdRef.current) {
//         authorInsightsRequestRef.current = false;
//         setIsLoadingAuthorInsights(false);
//       }
//     }
//   }

//   function openExternal(url: string) {
//     try {
//       window.open(url, '_blank', 'noopener,noreferrer');
//     } catch {
//       // Ignore browser popup errors.
//     }
//   }

//   function handleShareWhatsApp() {
//     const waUrl = `https://web.whatsapp.com/send?text=${encodeURIComponent(
//       `${displayTitle} ${shareUrl}`,
//     )}`;

//     openExternal(waUrl);
//   }

//   function handleShareFacebook() {
//     const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

//     openExternal(fbUrl);
//   }

//   function handleShareTwitter() {
//     const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
//       displayTitle,
//     )}&url=${encodeURIComponent(shareUrl)}`;

//     openExternal(twUrl);
//   }

//   function handleShareInstagram() {
//     const igUrl = 'https://www.instagram.com/';

//     openExternal(igUrl);
//   }

//   async function copyLinkToClipboard() {
//     try {
//       await navigator.clipboard.writeText(shareUrl);
//       setCopied(true);

//       window.setTimeout(() => {
//         setCopied(false);
//       }, 2500);
//     } catch {
//       // Ignore clipboard errors.
//     }
//   }

//   return (
//     <main className="blog-detail-page">
//       <article className="blogpage-card blogpage-stacked">
//         <AnimatedBlock
//           className="blogpage-media"
//           animationClass="animate-fade-in"
//           initialTransform="translateY(28px)"
//         >
//           <Image
//             src={displayImage}
//             alt={displayTitle}
//             fill
//             priority
//             className="blogpage-media-image"
//             unoptimized
//             onError={(e) => {
//               const img = e.currentTarget;

//               if (!img.src.endsWith(DEFAULT_BLOG_IMAGE)) {
//                 img.src = DEFAULT_BLOG_IMAGE;
//               }
//             }}
//           />
//         </AnimatedBlock>

//         <div className="blogpage-body blog-detail-layout">
//           <AnimatedBlock
//             className="blogpage-content"
//             animationClass="animate-fade-in-left"
//             initialTransform="translateX(-24px)"
//           >
//             <div className="blogpage-meta">
//               <span className="blogpage-category">{displayCategory}</span>
//             </div>

//             <h1 className="blogpage-title">{displayTitle}</h1>

//             {displayDate && (
//               <div className="blogpage-meta" style={{ marginBottom: '18px' }}>
//                 Published on {displayDate}
//               </div>
//             )}

//             {displayAuthor && (
//               <div className="blogpage-meta blog-author-meta">
//                 By{' '}
//                 <button
//                   type="button"
//                   className="blog-author-trigger"
//                   onClick={() => void openAuthorDrawer()}
//                   aria-haspopup="dialog"
//                   aria-controls="author-profile-drawer"
//                   aria-expanded={isAuthorDrawerOpen}
//                 >
//                   {displayAuthor}
//                 </button>
//               </div>
//             )}

//             <div>{contentBlocks.map((block, index) => renderBlock(block, index))}</div>

//             <AnimatedBlock
//               className="blog-action-row"
//               animationClass="animate-fade-in"
//               initialTransform="translateY(18px)"
//             >
//               <Link href="/blog" className="backbutton">
//                 {/* <div className="backbutton-icon">
//                   <ArrowUpLeft size={18} />
//                 </div> */}

//                 <span>Back to Blog</span>
//                 <div className="backbutton-icon">
//                   <ArrowUpRight size={18} />
//                 </div>
//               </Link>

//               <div className="share-container">
//                 <button type="button" className="backbutton">
//                   <span>Share Blog</span>
//                   <div className="backbutton-icon">
//                     <ArrowUpRight size={18} />
//                   </div>
//                 </button>

//                 <div className="share-popup" role="group" aria-label="Share this blog">
//                   <button
//                     type="button"
//                     onClick={handleShareWhatsApp}
//                     className="share-option whatsapp"
//                     aria-label="Share on WhatsApp"
//                     title="WhatsApp"
//                   >
//                     <FaWhatsapp aria-hidden="true" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={handleShareFacebook}
//                     className="share-option facebook"
//                     aria-label="Share on Facebook"
//                     title="Facebook"
//                   >
//                     <FaFacebookF aria-hidden="true" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={handleShareTwitter}
//                     className="share-option twitter"
//                     aria-label="Share on X"
//                     title="X"
//                   >
//                     <FaXTwitter aria-hidden="true" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={handleShareInstagram}
//                     className="share-option instagram"
//                     aria-label="Open Instagram"
//                     title="Instagram"
//                   >
//                     <FaInstagram aria-hidden="true" />
//                   </button>

//                   <button
//                     type="button"
//                     onClick={copyLinkToClipboard}
//                     className="share-option copy"
//                     aria-label="Copy blog link"
//                     title="Copy link"
//                   >
//                     <FaLink aria-hidden="true" />
//                   </button>
//                 </div>

//                 {copied && (
//                   <span className="share-copied-message" role="status">
//                     Link copied successfully!
//                   </span>
//                 )}
//               </div>
//             </AnimatedBlock>
//           </AnimatedBlock>

//           <aside className="blog-comments-side-card">
//             <h3 style={{ margin: '0 0 16px' }}>Comments</h3>

//             {blog.id ? (
//               <BlogCommentsPanel blogId={String(blog.id)} />
//             ) : (
//               <p>No comments available.</p>
//             )}
//           </aside>
//         </div>
//       </article>

//       {isAuthorDrawerOpen && (
//         <>
//           <button
//             type="button"
//             className="author-profile-backdrop"
//             aria-label="Close author details"
//             onClick={() => setIsAuthorDrawerOpen(false)}
//           />

//           <aside
//             id="author-profile-drawer"
//             className="author-profile-drawer"
//             role="dialog"
//             aria-modal="true"
//             aria-labelledby="author-profile-title"
//             tabIndex={-1}
//           >
//             <header className="author-profile-header">
//               <div className="author-profile-summary">
//                 <div className="author-profile-avatar">
//                   {authorProfileImage ? (
//                     <Image
//                       src={authorProfileImage}
//                       alt={displayAuthor}
//                       fill
//                       sizes="76px"
//                       className="author-profile-avatar-image"
//                       unoptimized
//                     />
//                   ) : (
//                     <span>
//                       {displayAuthor
//                         .split(/\s+/)
//                         .map((part) => part[0] ?? '')
//                         .join('')
//                         .slice(0, 2)
//                         .toUpperCase()}
//                     </span>
//                   )}
//                 </div>

//                 <div className="author-profile-copy">
//                   <h2 id="author-profile-title">{displayAuthor}</h2>
//                   {authorAffiliation && <p>{authorAffiliation}</p>}
//                   {safeLinkedinUrl && (
//                     <a
//                       href={safeLinkedinUrl}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="author-profile-linkedin"
//                       aria-label={`${displayAuthor} on LinkedIn`}
//                     >
//                       <FaLinkedinIn aria-hidden="true" />
//                     </a>
//                   )}
//                 </div>
//               </div>

//               <button
//                 type="button"
//                 className="author-profile-close"
//                 onClick={() => setIsAuthorDrawerOpen(false)}
//                 aria-label="Close author details"
//               >
//                 <X size={18} />
//               </button>
//             </header>

//             <div className="author-profile-divider" />

//             <section className="author-insights-section" aria-labelledby="author-insights-title">
//               <h3 id="author-insights-title">Latest Insights</h3>

//               {isLoadingAuthorInsights ? (
//                 <p className="author-insights-message">Loading latest posts...</p>
//               ) : authorInsightsError ? (
//                 <p className="author-insights-message" role="alert">
//                   {authorInsightsError}
//                 </p>
//               ) : authorInsights.length ? (
//                 <div className="author-insights-list">
//                   {authorInsights.map((insight) => (
//                     <Link
//                       key={insight.id}
//                       href={`/blog/${insight.slug}`}
//                       className="author-insight-card"
//                       onClick={() => setIsAuthorDrawerOpen(false)}
//                     >
//                       <span className="author-insight-content">
//                         <strong>{insight.title}</strong>
//                         {insight.publishedAt && (
//                           <span className="author-insight-date">
//                             <CalendarDays size={13} aria-hidden="true" />
//                             {formatInsightDate(insight.publishedAt)}
//                           </span>
//                         )}
//                       </span>
//                       <span className="author-insight-arrow" aria-hidden="true">
//                         <ArrowUpRight size={16} />
//                       </span>
//                     </Link>
//                   ))}
//                 </div>
//               ) : (
//                 <p className="author-insights-message">No recent posts found for this author.</p>
//               )}
//             </section>

//             <Link
//               href="/blog"
//               className="author-profile-all-posts"
//               onClick={() => setIsAuthorDrawerOpen(false)}
//             >
//               View All Posts <ArrowUpRight size={16} aria-hidden="true" />
//             </Link>
//           </aside>
//         </>
//       )}
//     </main>
//   );
// }

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowRight, ArrowUpLeft, ArrowUpRight, CalendarDays, X } from 'lucide-react';
import { FaFacebookF, FaInstagram, FaLink, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import useScrollAnimation from '../../../hooks/useScrollAnimation';
import BlogCommentsPanel from '@/components/BlogCommentsPanel';
import {
  fetchWebsiteBlogs,
  fetchWebsiteBlogBySlug,
  type WebsiteBlogContentBlock,
  type WebsiteBlogDetailItem,
  type WebsiteBlogItem,
} from '@/services/blogs.service';
import { getWebsiteBlogAuthorName, slugifyAuthorName } from '@/lib/blog-author';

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

  const directImage = getValidImageUrl(featureImage);

  if (directImage) {
    return directImage;
  }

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

  const seoImage = getValidImageUrl(blog.seo?.ogImage);

  if (seoImage) {
    return seoImage;
  }

  return DEFAULT_BLOG_IMAGE;
}

function getBlogAuthor(blog?: WebsiteBlogDetailItem | null): string {
  return getWebsiteBlogAuthorName(blog);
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

function formatInsightDate(value?: string): string {
  if (!value) return '';

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return '';

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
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
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isAuthorCardOpen, setIsAuthorCardOpen] = useState(false);
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false);
  const [authorInsights, setAuthorInsights] = useState<WebsiteBlogItem[]>([]);
  const [isLoadingAuthorInsights, setIsLoadingAuthorInsights] = useState(false);
  const [authorInsightsError, setAuthorInsightsError] = useState<string | null>(null);

  const authorInsightsRequestRef = useRef(false);
  const authorInsightsLoadedRef = useRef(false);
  const authorInsightsRequestIdRef = useRef(0);
  const authorCardRef = useRef<HTMLElement | null>(null);
  const authorTriggerRef = useRef<HTMLButtonElement | null>(null);
  const commentsCardRef = useRef<HTMLElement | null>(null);
  const commentsTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    authorInsightsRequestIdRef.current += 1;
    setIsAuthorCardOpen(false);
    setAuthorInsights([]);
    setAuthorInsightsError(null);
    setIsLoadingAuthorInsights(false);
    authorInsightsLoadedRef.current = false;
    authorInsightsRequestRef.current = false;

    return () => {
      authorInsightsRequestIdRef.current += 1;
    };
  }, [slug]);

  useEffect(() => {
    if (!isAuthorCardOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsAuthorCardOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAuthorCardOpen]);

  useEffect(() => {
    if (!isCommentsPanelOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsCommentsPanelOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCommentsPanelOpen]);

  useEffect(() => {
    if (!isAuthorCardOpen && !isCommentsPanelOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Node)) return;

      const clickedInsideCard =
        authorCardRef.current?.contains(target) ||
        commentsCardRef.current?.contains(target) ||
        authorTriggerRef.current?.contains(target) ||
        commentsTriggerRef.current?.contains(target);

      if (clickedInsideCard) return;

      setIsAuthorCardOpen(false);
      setIsCommentsPanelOpen(false);
    }

    document.addEventListener('pointerdown', handlePointerDown, true);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [isAuthorCardOpen, isCommentsPanelOpen]);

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
        <div
          className="blogpage-loading blog-detail-loading"
          role="status"
          aria-label="Loading blog"
        >
          <span className="blogpage-loader" aria-hidden="true" />
        </div>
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
  const displayAuthor = getBlogAuthor(blog);
  const authorSlug = slugifyAuthorName(displayAuthor);
  const displayDate = formatPublishedDate(blog.publishedAt);
  const displayImage = getBlogImage(blog);
  const contentBlocks = getBlogContentBlocks(blog);
  const authorCompany = blog.author?.company;

  const authorProfileImage = getValidImageUrl(blog.author?.profileImage);
  const linkedinUrl = blog.author?.socialLinks?.linkedin;

  const safeLinkedinUrl = linkedinUrl && /^https?:\/\//i.test(linkedinUrl) ? linkedinUrl : null;

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/blog/${slug}` : '';

  async function openAuthorCard() {
    if (!blog) return;

    setIsCommentsPanelOpen(false);
    setIsAuthorCardOpen(true);

    if (authorInsightsLoadedRef.current || authorInsightsRequestRef.current) {
      return;
    }

    // Capture blog data before the asynchronous request.
    const currentBlog = blog;
    const currentAuthorId = currentBlog.author?.id;
    const normalizedAuthorName = displayAuthor.trim().toLowerCase();

    authorInsightsRequestRef.current = true;

    const requestId = ++authorInsightsRequestIdRef.current;

    setIsLoadingAuthorInsights(true);
    setAuthorInsightsError(null);

    try {
      const response = await fetchWebsiteBlogs(1, 50);

      if (requestId !== authorInsightsRequestIdRef.current) {
        return;
      }

      const latestInsights = (response.data?.data ?? [])
        .filter((item) => {
          if (String(item.id) === String(currentBlog.id) || !item.slug) {
            return false;
          }

          if (currentAuthorId && item.author?.id) {
            return String(item.author.id) === String(currentAuthorId);
          }

          return getBlogAuthor(item).trim().toLowerCase() === normalizedAuthorName;
        })
        .sort((first, second) => {
          const firstDate = Date.parse(first.publishedAt ?? '');
          const secondDate = Date.parse(second.publishedAt ?? '');

          return (
            (Number.isNaN(secondDate) ? 0 : secondDate) - (Number.isNaN(firstDate) ? 0 : firstDate)
          );
        })
        .slice(0, 3);

      setAuthorInsights(latestInsights);
      authorInsightsLoadedRef.current = true;
    } catch (insightsError) {
      if (requestId === authorInsightsRequestIdRef.current) {
        setAuthorInsightsError(
          insightsError instanceof Error ? insightsError.message : 'Unable to load author posts.',
        );
      }
    } finally {
      if (requestId === authorInsightsRequestIdRef.current) {
        authorInsightsRequestRef.current = false;
        setIsLoadingAuthorInsights(false);
      }
    }
  }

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
            {/* <div className="blogpage-meta">
              <span className="blogpage-category">{displayCategory}</span>
            </div> */}

            <h1 className="blogpage-title">{displayTitle}</h1>

            {displayDate && (
              <div className="blogpage-meta" style={{ marginBottom: '18px' }}>
                Published on {displayDate}
              </div>
            )}

            {displayAuthor && (
              <div className="blogpage-meta blog-author-meta">
                By{' '}
                <button
                  type="button"
                  ref={authorTriggerRef}
                  className="blog-author-trigger"
                  onClick={() => {
                    if (isAuthorCardOpen) {
                      setIsAuthorCardOpen(false);
                    } else {
                      void openAuthorCard();
                    }
                  }}
                  aria-controls="blog-author-profile"
                  aria-expanded={isAuthorCardOpen}
                >
                  {displayAuthor}
                </button>
              </div>
            )}

            <div className="blog-detail-article-content">
              {isCommentsPanelOpen && (
                <aside
                  ref={commentsCardRef}
                  id="blog-comments-dialog"
                  className="blog-comments-dialog"
                  role="dialog"
                  aria-modal="false"
                  aria-labelledby="blog-comments-title"
                >
                  <header className="blog-comments-dialog-header">
                    <h2 id="blog-comments-title">Comments</h2>
                    <button
                      type="button"
                      className="author-profile-close"
                      onClick={() => setIsCommentsPanelOpen(false)}
                      aria-label="Close comments"
                    >
                      <X size={18} />
                    </button>
                  </header>
                  {blog.id ? (
                    <BlogCommentsPanel blogId={String(blog.id)} />
                  ) : (
                    <p>No comments available.</p>
                  )}
                </aside>
              )}

              {isAuthorCardOpen && (
                <aside
                  ref={authorCardRef}
                  className="blog-author-card blog-author-card--detail"
                  id="blog-author-profile"
                  aria-label={`${displayAuthor} author profile`}
                >
                  <header className="blog-author-card-header">
                    <div className="blog-author-card-portrait">
                      <svg
                        className="blog-author-card-portrait-accent"
                        viewBox="0 0 95 100"
                        aria-hidden="true"
                      >
                        <path d="M 2 88 V 29 C 2 14 14 2 29 2 H 83" />
                      </svg>

                      {authorProfileImage ? (
                        <Image
                          className="blog-author-card-avatar"
                          src={authorProfileImage}
                          alt={displayAuthor || 'Blog author'}
                          width={180}
                          height={180}
                          unoptimized
                        />
                      ) : (
                        <span className="blog-author-card-avatar blog-author-card-avatar--initials">
                          {displayAuthor.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="blog-author-card-identity">
                      <h2>{displayAuthor}</h2>
                      <div className="blog-author-card-meta">
                        <p>
                          {authorCompany?.designation && authorCompany.name ? (
                            <>
                              <span>{authorCompany.designation} at </span>
                              <strong className="blog-author-card-company">
                                {authorCompany.name}
                              </strong>
                            </>
                          ) : (
                            authorCompany?.designation ||
                            authorCompany?.name ||
                            'CIO Crown Contributor'
                          )}
                        </p>
                      </div>

                      {safeLinkedinUrl ? (
                        <a
                          className="blog-author-card-linkedin"
                          href={safeLinkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${displayAuthor} on LinkedIn`}
                        >
                          <span className="blog-author-card-linkedin-icon" aria-hidden="true">
                            in
                          </span>
                        </a>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      className="blog-author-card-close"
                      aria-label="Close author profile"
                      onClick={() => setIsAuthorCardOpen(false)}
                    >
                      <X size={18} />
                    </button>
                  </header>

                  <svg
                    className="blog-author-card-detail-decoration"
                    viewBox="0 0 370 110"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M 0 110 C 76 72, 230 58, 370 0 L 370 110 Z" fill="#f8e5e9" />
                    <path d="M 143 110 C 216 75, 314 38, 370 20 L 370 110 Z" fill="#e5ae32" />
                    <path d="M 163 110 C 236 77, 322 45, 370 27 L 370 110 Z" fill="#a40023" />
                  </svg>

                  <div className="blog-author-card-more">
                    <h3>
                      <span>Latest insights</span>
                    </h3>

                    {isLoadingAuthorInsights ? (
                      <p className="blog-author-card-status">Loading articles...</p>
                    ) : authorInsightsError ? (
                      <p className="blog-author-card-status" role="alert">
                        {authorInsightsError}
                      </p>
                    ) : (
                      <>
                        {authorInsights.slice(0, 4).map((insight) => (
                          <Link
                            className="blog-author-card-post"
                            href={`/blog/${insight.slug}`}
                            key={insight.id}
                            onClick={() => setIsAuthorCardOpen(false)}
                          >
                            <span className="blog-author-card-post-content">
                              <strong>{insight.title}</strong>
                              {insight.publishedAt ? (
                                <small>
                                  <CalendarDays size={16} aria-hidden="true" />
                                  <span>{formatInsightDate(insight.publishedAt)}</span>
                                </small>
                              ) : null}
                            </span>

                            <span className="blog-author-card-post-arrow" aria-hidden="true">
                              <ArrowRight size={22} />
                            </span>
                          </Link>
                        ))}

                        {authorInsights.length === 0 ? (
                          <p className="blog-author-card-status">
                            No other articles are available yet.
                          </p>
                        ) : null}
                      </>
                    )}

                    <Link
                      className="blog-author-card-all-posts"
                      href={`/blog/author/${authorSlug}`}
                      onClick={() => setIsAuthorCardOpen(false)}
                    >
                      <span>View All Posts</span>
                      <ArrowRight size={26} aria-hidden="true" />
                    </Link>
                  </div>
                </aside>
              )}
              {contentBlocks.map((block, index) => renderBlock(block, index))}
            </div>

            <AnimatedBlock
              className="blog-action-row"
              animationClass="animate-fade-in"
              initialTransform="translateY(18px)"
            >
              <Link href="/blog" className="backbutton">
                <span>Back to Blog</span>

                <div className="backbutton-icon">
                  <ArrowUpRight size={18} />
                </div>
              </Link>

              <div className="share-container">
                <button
                  type="button"
                  className="backbutton"
                  onClick={() => setIsShareOpen((isOpen) => !isOpen)}
                  aria-expanded={isShareOpen}
                  aria-controls="blog-share-options"
                >
                  <span>Share Blog</span>

                  <div className="backbutton-icon">
                    <ArrowUpRight size={18} />
                  </div>
                </button>

                {isShareOpen && (
                  <div
                    id="blog-share-options"
                    className="share-popup"
                    role="group"
                    aria-label="Share this blog"
                  >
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
                )}

                {copied && (
                  <span className="share-copied-message" role="status">
                    Link copied
                  </span>
                )}
              </div>
            </AnimatedBlock>
          </AnimatedBlock>

          <button
            type="button"
            ref={commentsTriggerRef}
            className="blog-comments-trigger"
            onClick={() => {
              setIsAuthorCardOpen(false);
              setIsCommentsPanelOpen((isOpen) => !isOpen);
            }}
            aria-label="Open blog comments"
            aria-haspopup="dialog"
            aria-controls="blog-comments-dialog"
            aria-expanded={isCommentsPanelOpen}
          >
            <Image
              src="/assets/hero/blog-comments-button.webp"
              alt=""
              width={64}
              height={64}
              priority
            />
          </button>
        </div>
      </article>
    </main>
  );
}
