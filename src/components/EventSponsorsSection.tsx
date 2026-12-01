'use client';

import Image from 'next/image';
import type { WebsiteSponsor } from '@/services/sponsors.service';

function getTierClass(tier?: string) {
  if (!tier) return 'event-sponsor-tier-default';
  return `event-sponsor-tier-${tier.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

function getSponsorInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export default function EventSponsorsSection({
  sponsors,
  error,
}: {
  sponsors: WebsiteSponsor[];
  error?: string | null;
}) {
  if (sponsors.length === 0 && !error) return null;

  return (
    <section className="event-sponsors-section" aria-labelledby="event-sponsors-heading">
      <div className="event-details-sidebar-card event-sponsors-card">
        <h3 id="event-sponsors-heading">Event Sponsors</h3>
        <p>{error ?? 'Our partners supporting this event.'}</p>

        {sponsors.length > 0 ? (
          <div className="event-sponsors-grid">
            {sponsors.map((sponsor) => (
              <article key={sponsor.id} className="event-sponsor-card">
                <div className="event-sponsor-logo-wrap">
                  {sponsor.logoUrl ? (
                    <Image
                      src={sponsor.logoUrl}
                      alt={`${sponsor.companyName || sponsor.name} logo`}
                      width={160}
                      height={56}
                      unoptimized
                      className="event-sponsor-logo"
                    />
                  ) : (
                    <span className="event-sponsor-logo-fallback" aria-hidden="true">
                      {getSponsorInitials(sponsor.name)}
                    </span>
                  )}
                </div>

                <div className="event-sponsor-meta">
                  <strong className="event-sponsor-name">{sponsor.name}</strong>
                  {sponsor.companyName && sponsor.companyName !== sponsor.name ? (
                    <span className="event-sponsor-company">{sponsor.companyName}</span>
                  ) : null}
                  {sponsor.tier ? (
                    <span className={`event-sponsor-tier ${getTierClass(sponsor.tier)}`}>
                      {sponsor.tier}
                    </span>
                  ) : null}
                  {sponsor.description ? (
                    <p className="event-sponsor-description">{sponsor.description}</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
