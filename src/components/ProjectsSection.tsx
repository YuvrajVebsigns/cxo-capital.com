'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { fetchWebsiteEvents, WebsiteEvent } from '@/services/events.service';

const FALLBACK_IMAGE = '/assets/blogs/blog-1.webp';

export default function ProjectsSection() {
  const [events, setEvents] = useState<WebsiteEvent[] | null>(null);

  useEffect(() => {
    fetchWebsiteEvents().then((response) => {
      const data = Array.isArray(response) ? response : [];

      // console.log('Events:', data);
      setEvents(data);
    });
    // .catch((error) => {
    //   // console.error('Events API Error:', error);
    //   setEvents([]);
    // });
  }, []);

  const customLeftRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.12,
  });

  const customRightRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-right',
    initialTransform: 'translateX(40px)',
    threshold: 0.12,
  });

  // Extract image from actual API response
  const getImageUrl = (item: WebsiteEvent): string => {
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
      return banner;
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

    if (typeof item.image === 'string' && item.image) {
      return item.image;
    }

    if (typeof item.heroImage === 'string' && item.heroImage) {
      return item.heroImage;
    }

    return FALLBACK_IMAGE;
  };

  return (
    <section className="project-section">
      <div className="project-container">
        <div className="project-heading"></div>

        <div className="project-top-bar">
          <h6 className="project-subtitle">
            <Image
              src="/assets/icon.png"
              alt="Custom Events"
              width={20}
              height={20}
              className="expertise-label-icon"
            />
            <span>OUR EVENTS</span>
          </h6>

          <Link href="/events" className="blogs-more-btn">
            <span>More Events</span>
            <span className="blogs-more-icon">
              <ArrowUpRight size={16} />
            </span>
          </Link>
        </div>

        <div className="project-grid">
          {events === null ? (
            <div className="events-loading">Loading events…</div>
          ) : events.length === 0 ? (
            <div className="events-empty">No events available.</div>
          ) : (
            events.slice(0, 2).map((item, index) => {
              const title = String(item.title ?? item['name'] ?? item['eventName'] ?? 'Event');

              const slug = String(
                item['slug'] || item.id || title.toLowerCase().replace(/\s+/g, '-'),
              );

              const imageSrc = getImageUrl(item);

              const category = String(item.category ?? item.type ?? 'Events');

              return (
                <Link key={slug} href={`/events/${slug}`}>
                  <div className="project-card" ref={index === 0 ? customLeftRef : customRightRef}>
                    <div className="project-image-wrap project-image-wrap--contain">
                      <img
                        src={imageSrc}
                        alt={title}
                        className="project-image project-image--contain"
                        loading="lazy"
                        onError={(e) => {
                          const img = e.currentTarget;

                          // console.error('Event image failed:', img.src);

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
            })
          )}
        </div>
      </div>
    </section>
  );
}
