'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { useEffect, useState } from 'react';
import { fetchWebsiteEvents, WebsiteEvent } from '@/services/events.service';

const FALLBACK_IMAGE = '/assets/blogs/blog-1.webp';

function getSafeImageSrc(item: WebsiteEvent): string {
  const banner = item.bannerImage as
    | string
    | {
        original?: string;
        thumbnail?: string;
        small?: string;
        medium?: string;
        large?: string;
        url?: string;
        src?: string;
        path?: string;
      }
    | undefined;

  if (typeof banner === 'string' && banner.trim()) {
    return banner.trim();
  }

  if (banner && typeof banner === 'object') {
    const imageUrl =
      banner.original ||
      banner.large ||
      banner.medium ||
      banner.small ||
      banner.thumbnail ||
      banner.url ||
      banner.src ||
      banner.path;

    if (imageUrl) return imageUrl;
  }

  const bannerImageId = item['bannerImageId'] as
    | {
        url?: string;
        urlVariants?: {
          thumbnail?: string;
          small?: string;
          medium?: string;
          large?: string;
        };
      }
    | undefined;

  if (bannerImageId?.urlVariants) {
    return (
      bannerImageId.urlVariants.large ||
      bannerImageId.urlVariants.medium ||
      bannerImageId.urlVariants.small ||
      bannerImageId.urlVariants.thumbnail ||
      bannerImageId.url ||
      FALLBACK_IMAGE
    );
  }

  if (typeof item.image === 'string' && item.image.trim()) {
    return item.image;
  }

  if (typeof item.heroImage === 'string' && item.heroImage.trim()) {
    return item.heroImage;
  }

  if (typeof item.banner === 'string' && item.banner.trim()) {
    return item.banner;
  }

  return FALLBACK_IMAGE;
}

export default function EventsPage() {
  const [events, setEvents] = useState<WebsiteEvent[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadEvents() {
      try {
        setIsLoading(true);

        const data = await fetchWebsiteEvents();

        // console.log('Events API Response:', data);

        if (isMounted) {
          setEvents(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        // console.error('Error loading events:', error);

        if (isMounted) {
          setEvents([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadEvents();

    return () => {
      isMounted = false;
    };
  }, []);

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

  const leftRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.12,
    once: false,
  });

  const rightRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-right',
    initialTransform: 'translateX(40px)',
    threshold: 0.12,
    once: false,
  });

  return (
    <>
      <section className="blog-hero">
        <div className="blog-hero-media" ref={heroMediaRef}>
          <Image
            src="/assets/blogs/blog-1.webp"
            alt="Events"
            fill
            priority
            sizes="100vw"
            className="blog-hero-image"
          />
        </div>

        <div className="blog-hero-overlay" />

        <div className="blog-hero-content" ref={heroContentRef}>
          <h1>Event Calendar</h1>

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

            <p>Events</p>
          </div>
        </div>
      </section>

      <section className="project-section">
        <div className="project-container">
          {isLoading ? (
            <div
              className="blogpage-loading events-page-loading"
              role="status"
              aria-label="Loading events"
            >
              <span className="blogpage-loader" aria-hidden="true" />
            </div>
          ) : events && events.length > 0 ? (
            <div className="project-grid">
              {events.map((item: WebsiteEvent, index: number) => {
                const title = String(item.title ?? item.name ?? item.eventName ?? 'Event');

                const slug = String(
                  item['slug'] ||
                    item.id ||
                    title
                      .toLowerCase()
                      .replace(/\s+/g, '-')
                      .replace(/[^a-z0-9-]/g, ''),
                );

                const imageSrc = getSafeImageSrc(item);

                const category =
                  typeof item.category === 'string' && item.category.trim()
                    ? item.category
                    : String(item['type'] ?? 'Events');

                const ref = index % 2 === 0 ? leftRef : rightRef;

                return (
                  <Link key={slug} href={`/events/${slug}`}>
                    <div className="project-card" ref={ref}>
                      <div className="project-image-wrap project-image-wrap--contain">
                        <img
                          src={imageSrc}
                          alt={title}
                          className="project-image project-image--contain"
                          loading="lazy"
                          onError={(e) => {
                            const img = e.currentTarget;

                            // console.error('Event image failed to load:', img.src);

                            img.onerror = null;
                            img.src = FALLBACK_IMAGE;
                          }}
                        />
                      </div>

                      <div className="project-overlay">
                        <span className="project-category">{category}</span>

                        <div className="project-content">
                          <h3>{title}</h3>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div
              className="events-empty"
              style={{
                padding: '60px 20px',
                textAlign: 'center',
              }}
            >
              No events available at the moment.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
