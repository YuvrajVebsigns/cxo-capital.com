'use client';

import Image from 'next/image';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

const cards = [
  {
    title: 'Events',
    description:
      'Participate in exclusive conferences, leadership summits, networking forums and executive roundtables designed for ICT decision-makers.',
    image: '/assets/aboutus/event.png',
  },
  {
    title: 'Winners',
    description:
      'Celebrating outstanding CIOs, technology leaders and organizations driving innovation and digital transformation across industries.',
    image: '/assets/aboutus/winner.png',
  },
  {
    title: 'Speakers',
    description:
      'Learn from renowned CIOs, CTOs, CISOs and industry experts sharing real-world experiences, trends and strategic insights.',
    image: '/assets/aboutus/speaker.png',
  },
  {
    title: 'Partners',
    description:
      'Connect with leading technology companies, solution providers and strategic partners to build lasting business relationships.',
    image: '/assets/aboutus/partner.png',
  },
];

export default function CIOpowerlistPage() {
  const sectionRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-up',
    initialTransform: 'translateY(40px)',
  });

  const cardRef1 = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.2,
  });

  const cardRef2 = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.2,
  });

  const cardRef3 = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.2,
  });

  const cardRef4 = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-left',
    initialTransform: 'translateX(-40px)',
    threshold: 0.2,
  });

  const cardRefs = [cardRef1, cardRef2, cardRef3, cardRef4];

  return (
    <main>
      {/* Hero Video Section */}
      <section className="hero-section">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="CIO Choice introduction video"
        >
          <source src="/assets/hero/mea22.mp4" type="video/mp4" />
          Your browser does not support HTML video.
        </video>

        <div className="hero-overlay" />
      </section>

      {/* About Us Section */}
      <section ref={sectionRef} className="aboutsection1-section">
        <div className="aboutsection1-container">
          <div className="aboutsection1-heading">
            <div className="aboutsection1-label">
              <Image
                src="/assets/icon.png"
                alt="About Us"
                width={20}
                height={20}
                className="aboutsection1-label-icon"
              />

              <span className="aboutsection1-label-text">About Us</span>
            </div>

            <h2 className="aboutsection1-title">
              ABOUT <span>CIO CHOICE</span>
            </h2>

            <p className="aboutsection1-description">
              CIO Choice is a powerful recognition platform for ICT brands to promote their
              products, services and solutions among CIOs and digital leaders.
            </p>
          </div>

          <div className="aboutsection1-grid">
            {cards.map((card, index) => (
              <div key={card.title} ref={cardRefs[index]} className="aboutsection1-card">
                <div className="aboutsection1-image-wrap">
                  <Image
                    src={card.image}
                    alt={card.title}
                    width={320}
                    height={220}
                    className="aboutsection1-card-img"
                  />
                </div>

                <h3 className="aboutsection1-card-title">{card.title}</h3>

                <p className="aboutsection1-card-description">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Website CTA Section */}
      <section className="website-cta-section">
        <div className="website-cta-container">
          <span className="website-cta-label">Explore More</span>

          <h2>
            Want to Explore the Complete <br />
            <span>CIO Choice</span> Experience?
          </h2>

          <p>
            Visit the official CIO Choice website to discover award categories, winners, events,
            speakers, partners, photo galleries, videos and much more.
          </p>

          <a
            href="https://mea.cio-choice.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="website-cta-btn"
          >
            Visit Full Website
          </a>
        </div>
      </section>
    </main>
  );
}
