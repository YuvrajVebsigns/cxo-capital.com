'use client';

import Image from 'next/image';

const benefits = [
  {
    number: '01',
    title: 'Access a Premier Network',
    description:
      'Expand your professional network, connect with like-minded peers, and gain valuable insights from other ICT executives through virtual and in-person engagements.',
    image: '/assets/CXO Ecosystem/internet.webp',
  },
  {
    number: '02',
    title: 'Share Success Stories',
    description:
      'Share your achievements and milestones with a network of peers. Get your articles and blog posts featured to showcase your expertise and build credibility.',
    image: '/assets/CXO Ecosystem/success.webp',
  },
  {
    number: '03',
    title: 'Explore a Curated Ecosystem',
    description:
      'Discover established ICT brands and emerging B2B startups, carefully curated for their innovative solutions and potential to maximise business value.',
    image: '/assets/CXO Ecosystem/ecosystem.webp',
  },
  {
    number: '04',
    title: 'Discover Tailored Solutions',
    description:
      'Explore a wide range of technology solutions and services tailored to your industry and find the right match for your organisation’s business needs.',
    image: '/assets/CXO Ecosystem/idea.webp',
  },
  {
    number: '05',
    title: 'Connect Directly with Startups',
    description:
      'Initiate meaningful discussions and partnerships directly with B2B startups to explore their offerings, encourage collaboration and drive mutual growth.',
    image: '/assets/CXO Ecosystem/connection.webp',
  },
  {
    number: '06',
    title: 'Access Expert Insights',
    description:
      'Stay updated with industry insights, emerging trends and ICT leaders’ perspectives to make informed decisions about adopting cutting-edge technologies.',
    image: '/assets/CXO Ecosystem/rating-stars.webp',
  },
];

const galleryImages = [
  {
    src: '/assets/CXO Ecosystem/20220623_203024-1.webp',
    alt: 'CXO Capital technology leadership networking',
  },
  {
    src: '/assets/CXO Ecosystem/CH6A8659-1.webp',
    alt: 'CXO Capital executive networking event',
  },
  {
    src: '/assets/CXO Ecosystem/IMG_2935.webp',
    alt: 'CXO Capital business networking and collaboration',
  },
  {
    src: '/assets/CXO Ecosystem/IMG_3448.webp',
    alt: 'CXO Capital technology leadership gathering',
  },
];

export default function ConnectingEcosystem() {
  return (
    <section className="cxo-ecosystem-section">
      <div className="cxo-ecosystem-container">
        {/* SECTION INTRO */}
        <div className="cxo-ecosystem-heading">
          {/* <span className="cxo-ecosystem-eyebrow">
            THE CXO CAPITAL NETWORK
          </span> */}

          <span className="blogs-subtitle">
            <Image
              src="/assets/icon.png"
              alt="Blogs"
              width={20}
              height={20}
              className="expertise-label-icon"
            />
            <span className="blogs-subtitle-text">THE CXO CAPITAL NETWORK</span>
          </span>

          {/* <h2>
            Connecting the <span>CXO Ecosystem</span>
          </h2>

          <p>
            Bringing technology leaders, enterprises and emerging B2B
            startups together to create meaningful connections, discover
            opportunities and shape the future of technology.
          </p> */}
        </div>

        {/* INTRODUCTION */}
        <div className="cxo-ecosystem-intro">
          <div className="cxo-ecosystem-intro-content">
            <span className="cxo-ecosystem-tag">FOR TECHNOLOGY LEADERS</span>
            <h2>Connecting the CXO Ecosystem</h2>
            <h3>
              Built for <span>CXOs</span>
            </h3>

            <div className="cxo-ecosystem-roles">
              <span>CIOs</span>
              <span>CTOs</span>
              <span>CDOs</span>
              <span>CISOs</span>
              <span>IT Decision Makers</span>
            </div>

            <p>
              As a CXO, whether you are looking to expand your network, discover potential partners
              and vendors, or identify the right talent for your team, CXO Capital is the perfect
              place to start.
            </p>

            <p>
              We streamline your search for strategic partners by connecting you with enterprises
              and emerging B2B startups aligned with your organisation’s unique objectives.
            </p>
          </div>

          {/* FOUR IMAGE GALLERY */}
          <div className="cxo-ecosystem-visual">
            <div className="cxo-ecosystem-gallery">
              {galleryImages.map((image, index) => (
                <div className="cxo-ecosystem-gallery-item" key={image.src}>
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="cxo-ecosystem-photo"
                  />

                  <span className="cxo-ecosystem-gallery-number">0{index + 1}</span>
                </div>
              ))}
            </div>

            <div className="cxo-ecosystem-image-accent">
              <span>THE CXO CAPITAL NETWORK</span>
              <strong>Connect. Collaborate. Innovate.</strong>
            </div>
          </div>
        </div>

        {/* BENEFITS */}
        <div className="cxo-ecosystem-benefits" id="cxo-ecosystem-benefits">
          {/* <div className="cxo-ecosystem-benefits-heading">
            <span className="cxo-ecosystem-eyebrow">
              YOUR NETWORK. YOUR ADVANTAGE.
            </span>

            <h3>
              Everything You Need to <span>Grow and Connect</span>
            </h3>

            <p>
              Discover the opportunities and resources available
              through the CXO Capital ecosystem.
            </p>
          </div> */}

          <div className="cxo-ecosystem-grid">
            {benefits.map((benefit) => (
              <article className="cxo-ecosystem-card" key={benefit.number}>
                <div className="cxo-ecosystem-card-top">
                  <span className="cxo-ecosystem-number">{benefit.number}</span>

                  <div className="cxo-ecosystem-icon">
                    <Image
                      src={benefit.image}
                      alt={benefit.title}
                      width={48}
                      height={48}
                      unoptimized
                    />
                  </div>
                </div>

                <h4>{benefit.title}</h4>

                <p>{benefit.description}</p>

                <div className="cxo-ecosystem-card-line" />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
