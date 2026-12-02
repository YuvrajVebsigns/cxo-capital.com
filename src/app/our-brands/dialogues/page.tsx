// 'use client';

// import { useEffect, useRef, useState } from 'react';
// import Image from 'next/image';
// import { useScrollAnimation } from '@/hooks/useScrollAnimation';
// import { fetchWebsitePageBySlug, type WebsitePage } from '@/services/pages.services';

// const cards = [
//   {
//     title: 'Events',
//     description:
//       'Participate in exclusive conferences, leadership summits, networking forums and executive roundtables designed for ICT decision-makers.',
//     image: '/assets/aboutus/event.png',
//   },
//   {
//     title: 'Winners',
//     description:
//       'Celebrating outstanding CIOs, technology leaders and organizations driving innovation and digital transformation across industries.',
//     image: '/assets/aboutus/winner.png',
//   },
//   {
//     title: 'Speakers',
//     description:
//       'Learn from renowned CIOs, CTOs, CISOs and industry experts sharing real-world experiences, trends and strategic insights.',
//     image: '/assets/aboutus/speaker.png',
//   },
//   {
//     title: 'Partners',
//     description:
//       'Connect with leading technology companies, solution providers and strategic partners to build lasting business relationships.',
//     image: '/assets/aboutus/partner.png',
//   },
// ];

// type DialogueTestimonial = {
//   author: string;
//   role: string;
//   quote: string;
//   avatar: string;
// };

// type DialogueTestimonialSection = {
//   sectionTitle: string;
//   testimonials: DialogueTestimonial[];
// };

// function isRecord(value: unknown): value is Record<string, unknown> {
//   return typeof value === 'object' && value !== null && !Array.isArray(value);
// }

// function getText(value: unknown): string {
//   if (typeof value === 'string') {
//     return value.replace(/<[^>]*>/g, ' ').trim();
//   }

//   if (typeof value === 'number') {
//     return String(value);
//   }

//   if (Array.isArray(value)) {
//     return value.map(getText).find(Boolean) || '';
//   }

//   if (!isRecord(value)) {
//     return '';
//   }

//   for (const key of ['text', 'value', 'title', 'name', 'label', 'content']) {
//     const text = getText(value[key]);

//     if (text) {
//       return text;
//     }
//   }

//   return '';
// }

// function getImageUrl(value: unknown): string {
//   if (typeof value === 'string') {
//     return value.trim();
//   }

//   if (!isRecord(value)) {
//     return '';
//   }

//   return getText(value.url) || getText(value.src);
// }

// function getTestimonial(value: unknown): DialogueTestimonial | null {
//   if (!isRecord(value)) {
//     return null;
//   }

//   const testimonial = {
//     author: getText(value.author) || getText(value.name),
//     role: getText(value.role),
//     quote: getText(value.quote) || getText(value.description),
//     avatar: getImageUrl(value.avatar) || getImageUrl(value.image),
//   };

//   return Object.values(testimonial).some(Boolean) ? testimonial : null;
// }

// function extractTestimonialSection(page: WebsitePage | null): DialogueTestimonialSection | null {
//   if (!page) {
//     return null;
//   }

//   function findSection(value: unknown): DialogueTestimonialSection | null {
//     if (Array.isArray(value)) {
//       for (const item of value) {
//         const found = findSection(item);

//         if (found) {
//           return found;
//         }
//       }

//       return null;
//     }

//     if (!isRecord(value)) {
//       return null;
//     }

//     const data = isRecord(value.data) ? value.data : value;

//     if (Array.isArray(data.testimonials)) {
//       return {
//         sectionTitle: getText(data.sectionTitle) || getText(value.sectionTitle),
//         testimonials: data.testimonials
//           .map(getTestimonial)
//           .filter((item): item is DialogueTestimonial => item !== null),
//       };
//     }

//     for (const nestedValue of Object.values(value)) {
//       const found = findSection(nestedValue);

//       if (found) {
//         return found;
//       }
//     }

//     return null;
//   }

//   return findSection(page);
// }

// /* Individual testimonial card */
// function DialogueTestimonialCard({ testimonial }: { testimonial: DialogueTestimonial }) {
//   const [expanded, setExpanded] = useState(false);
//   const [hasMore, setHasMore] = useState(false);

//   const quoteRef = useRef<HTMLParagraphElement>(null);

//   const isUrl = /^https?:\/\//i.test(testimonial.quote.trim());

//   useEffect(() => {
//     const element = quoteRef.current;

//     if (!element || isUrl || !testimonial.quote) {
//       setHasMore(false);
//       return;
//     }

//     const checkOverflow = () => {
//       setHasMore(element.scrollHeight > element.clientHeight + 1);
//     };

//     checkOverflow();

//     const resizeObserver = new ResizeObserver(checkOverflow);
//     resizeObserver.observe(element);

//     return () => {
//       resizeObserver.disconnect();
//     };
//   }, [testimonial.quote, isUrl]);

//   return (
//     <article className="dialogues-highlight-card">
//       {testimonial.avatar && (
//         <div className="dialogues-testimonial-image">
//           <Image
//             src={testimonial.avatar}
//             alt={testimonial.author || 'Testimonial author'}
//             width={100}
//             height={100}
//             className="dialogues-testimonial-avatar"
//             unoptimized={/^https?:\/\//i.test(testimonial.avatar)}
//           />
//         </div>
//       )}

//       <div className="dialogues-testimonial-content">
//         {testimonial.author && <h3>{testimonial.author}</h3>}

//         {testimonial.role && <span className="dialogues-testimonial-role">{testimonial.role}</span>}

//         {testimonial.quote && (
//           <div className="dialogues-testimonial-quote-wrapper">
//             {isUrl ? (
//               <a
//                 href={testimonial.quote.trim()}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="dialogues-testimonial-link"
//               >
//                 View
//               </a>
//             ) : (
//               <>
//                 <p
//                   ref={quoteRef}
//                   className={`dialogues-testimonial-quote ${expanded ? 'expanded' : 'collapsed'}`}
//                 >
//                   {testimonial.quote}
//                 </p>

//                 <button
//                   type="button"
//                   className="dialogues-read-more"
//                   onClick={() => setExpanded((previous) => !previous)}
//                 >
//                   {expanded ? 'Read Less' : 'Read More'}
//                 </button>
//               </>
//             )}
//           </div>
//         )}
//       </div>
//     </article>
//   );
// }

// export default function CIOpowerlistPage() {
//   const [testimonialSection, setTestimonialSection] = useState<DialogueTestimonialSection | null>(
//     null,
//   );

//   const [testimonialNotice, setTestimonialNotice] = useState('Loading testimonials...');

//   const sectionRef = useScrollAnimation<HTMLDivElement>({
//     animationClass: 'animate-fade-in-up',
//     initialTransform: 'translateY(40px)',
//   });

//   const cardRef1 = useScrollAnimation<HTMLDivElement>({
//     animationClass: 'animate-fade-in-left',
//     initialTransform: 'translateX(-40px)',
//     threshold: 0.2,
//   });

//   const cardRef2 = useScrollAnimation<HTMLDivElement>({
//     animationClass: 'animate-fade-in-left',
//     initialTransform: 'translateX(-40px)',
//     threshold: 0.2,
//   });

//   const cardRef3 = useScrollAnimation<HTMLDivElement>({
//     animationClass: 'animate-fade-in-left',
//     initialTransform: 'translateX(-40px)',
//     threshold: 0.2,
//   });

//   const cardRef4 = useScrollAnimation<HTMLDivElement>({
//     animationClass: 'animate-fade-in-left',
//     initialTransform: 'translateX(-40px)',
//     threshold: 0.2,
//   });

//   const cardRefs = [cardRef1, cardRef2, cardRef3, cardRef4];

//   useEffect(() => {
//     let active = true;

//     async function loadTestimonials() {
//       try {
//         const page = await fetchWebsitePageBySlug('cio-dialogue');

//         if (!active) {
//           return;
//         }

//         if (!page) {
//           setTestimonialNotice('Unable to load CIO Dialogues testimonials.');
//           return;
//         }

//         const content = extractTestimonialSection(page);

//         if (content) {
//           setTestimonialSection(content);

//           setTestimonialNotice(content.testimonials.length ? '' : 'No testimonials are available.');
//         } else {
//           setTestimonialNotice('No testimonials were returned by the CIO Dialogues API.');
//         }
//       } catch {
//         if (active) {
//           setTestimonialNotice('Unable to load CIO Dialogues testimonials.');
//         }
//       }
//     }

//     void loadTestimonials();

//     return () => {
//       active = false;
//     };
//   }, []);

//   return (
//     <main>
//       {/* Hero Section */}
//       <section className="hero-section">
//         <Image
//           src="/assets/hero/hero-dialogue.png"
//           alt="CIO Dialogues"
//           width={1400}
//           height={800}
//           priority
//           className="hero-image"
//         />

//         <div className="hero-overlay" />
//       </section>

//       {/* About Us Section */}
//       <section ref={sectionRef} className="aboutsection1-section">
//         <div className="aboutsection1-container">
//           <div className="aboutsection1-heading">
//             <div className="aboutsection1-label">
//               <Image
//                 src="/assets/icon.png"
//                 alt="About Us"
//                 width={20}
//                 height={20}
//                 className="aboutsection1-label-icon"
//               />

//               <span className="aboutsection1-label-text">About Us</span>
//             </div>

//             <h2 className="aboutsection1-title">
//               ABOUT <span>CIO DIALOGUES</span>
//             </h2>

//             <p className="aboutsection1-description">
//               CIO Dialogues is a powerful recognition platform for ICT brands to promote their
//               products, services and solutions among CIOs and digital leaders.
//             </p>
//           </div>

//           <div className="aboutsection1-grid">
//             {cards.map((card, index) => (
//               <div key={card.title} ref={cardRefs[index]} className="aboutsection1-card">
//                 <div className="aboutsection1-image-wrap">
//                   <Image
//                     src={card.image}
//                     alt={card.title}
//                     width={320}
//                     height={220}
//                     className="aboutsection1-card-img"
//                   />
//                 </div>

//                 <h3 className="aboutsection1-card-title">{card.title}</h3>

//                 <p className="aboutsection1-card-description">{card.description}</p>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CIO Dialogues Testimonials Section */}
//       <section className="dialogues-highlights-section">
//         <div className="dialogues-highlights-container">
//           <div className="dialogues-highlights-heading">
//             <h2>CIO Dialogues</h2>

//             <p>
//               CIO Dialogues is a dynamic digital platform designed specifically for C-Suite Leaders,
//               to engage in peer-to-peer learning and knowledge exchange. It offers insights from
//               decision-makers and industry experts across the ICT sector.
//             </p>
//           </div>

//           <div className="dialogues-highlights-grid">
//             {testimonialSection?.testimonials.length ? (
//               testimonialSection.testimonials.map((testimonial, index) => (
//                 <DialogueTestimonialCard
//                   key={`${testimonial.author}-${index}`}
//                   testimonial={testimonial}
//                 />
//               ))
//             ) : (
//               <p role="status" aria-live="polite">
//                 {testimonialNotice || 'No testimonials are available.'}
//               </p>
//             )}
//           </div>
//         </div>
//       </section>

//       {/* Website CTA Section */}
//       <section className="website-cta-section">
//         <div className="website-cta-container">
//           <span className="website-cta-label">Explore More</span>

//           <h2>
//             Want to Explore the Complete <br />
//             <span>CIO Dialogues</span> Experience?
//           </h2>

//           <p>
//             Visit the official CIO Dialogues website to discover award categories, winners, events,
//             speakers, partners, photo galleries, videos and much more.
//           </p>

//           <a
//             href="https://cio-dialogues.uatcoremedia.vebsigns.com/"
//             target="_blank"
//             rel="noopener noreferrer"
//             className="website-cta-btn"
//           >
//             Visit Full Website
//           </a>
//         </div>
//       </section>
//     </main>
//   );
// }

'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { fetchWebsitePageBySlug, type WebsitePage } from '@/services/pages.services';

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

type DialogueTestimonial = {
  author: string;
  role: string;
  quote: string;
  avatar: string;
};

type DialogueTestimonialSection = {
  sectionTitle: string;
  testimonials: DialogueTestimonial[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getText(value: unknown): string {
  if (typeof value === 'string') {
    return value.replace(/<[^>]*>/g, ' ').trim();
  }

  if (typeof value === 'number') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(getText).find(Boolean) || '';
  }

  if (!isRecord(value)) {
    return '';
  }

  for (const key of ['text', 'value', 'title', 'name', 'label', 'content']) {
    const text = getText(value[key]);

    if (text) {
      return text;
    }
  }

  return '';
}

function getImageUrl(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (!isRecord(value)) {
    return '';
  }

  return getText(value.url) || getText(value.src);
}

function getTestimonial(value: unknown): DialogueTestimonial | null {
  if (!isRecord(value)) {
    return null;
  }

  const testimonial = {
    author: getText(value.author) || getText(value.name),
    role: getText(value.role),
    quote: getText(value.quote) || getText(value.description),
    avatar: getImageUrl(value.avatar) || getImageUrl(value.image),
  };

  return Object.values(testimonial).some(Boolean) ? testimonial : null;
}

function extractTestimonialSection(page: WebsitePage | null): DialogueTestimonialSection | null {
  if (!page) {
    return null;
  }

  function findSection(value: unknown): DialogueTestimonialSection | null {
    if (Array.isArray(value)) {
      for (const item of value) {
        const found = findSection(item);

        if (found) {
          return found;
        }
      }

      return null;
    }

    if (!isRecord(value)) {
      return null;
    }

    const data = isRecord(value.data) ? value.data : value;

    if (Array.isArray(data.testimonials)) {
      return {
        sectionTitle: getText(data.sectionTitle) || getText(value.sectionTitle),
        testimonials: data.testimonials
          .map(getTestimonial)
          .filter((item): item is DialogueTestimonial => item !== null),
      };
    }

    for (const nestedValue of Object.values(value)) {
      const found = findSection(nestedValue);

      if (found) {
        return found;
      }
    }

    return null;
  }

  return findSection(page);
}

/* Individual testimonial card */
function DialogueTestimonialCard({ testimonial }: { testimonial: DialogueTestimonial }) {
  const [expanded, setExpanded] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const quoteRef = useRef<HTMLParagraphElement>(null);

  const isUrl = /^https?:\/\//i.test(testimonial.quote.trim());

  useEffect(() => {
    const element = quoteRef.current;

    if (!element || isUrl || !testimonial.quote) {
      setHasMore(false);
      return;
    }

    const checkOverflow = () => {
      setHasMore(element.scrollHeight > element.clientHeight + 1);
    };

    checkOverflow();

    const resizeObserver = new ResizeObserver(checkOverflow);
    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, [testimonial.quote, isUrl]);

  return (
    <article className="dialogues-highlight-card">
      {testimonial.avatar && (
        <div className="dialogues-testimonial-image">
          <Image
            src={testimonial.avatar}
            alt={testimonial.author || 'Testimonial author'}
            width={100}
            height={100}
            className="dialogues-testimonial-avatar"
            unoptimized={/^https?:\/\//i.test(testimonial.avatar)}
          />
        </div>
      )}

      <div className="dialogues-testimonial-content">
        {testimonial.author && <h3>{testimonial.author}</h3>}

        {testimonial.role && <span className="dialogues-testimonial-role">{testimonial.role}</span>}

        {testimonial.quote && (
          <div className="dialogues-testimonial-quote-wrapper">
            {isUrl ? (
              <a
                href={testimonial.quote.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="dialogues-testimonial-link"
              >
                View
              </a>
            ) : (
              <>
                <p
                  ref={quoteRef}
                  className={`dialogues-testimonial-quote ${expanded ? 'expanded' : 'collapsed'}`}
                >
                  {testimonial.quote}
                </p>

                {hasMore && (
                  <button
                    type="button"
                    className="dialogues-read-more"
                    onClick={() => setExpanded((previous) => !previous)}
                  >
                    {expanded ? 'Read Less' : 'Read More'}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function CIOpowerlistPage() {
  const [testimonialSection, setTestimonialSection] = useState<DialogueTestimonialSection | null>(
    null,
  );

  const [testimonialNotice, setTestimonialNotice] = useState('Loading testimonials...');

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

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      try {
        const page = await fetchWebsitePageBySlug('cio-dialogue');

        if (!active) {
          return;
        }

        if (!page) {
          setTestimonialNotice('Unable to load CIO Dialogues testimonials.');
          return;
        }

        const content = extractTestimonialSection(page);

        if (content) {
          setTestimonialSection(content);

          setTestimonialNotice(content.testimonials.length ? '' : 'No testimonials are available.');
        } else {
          setTestimonialNotice('No testimonials were returned by the CIO Dialogues API.');
        }
      } catch {
        if (active) {
          setTestimonialNotice('Unable to load CIO Dialogues testimonials.');
        }
      }
    }

    void loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="hero-section">
        <Image
          src="/assets/hero/hero-dialogue.png"
          alt="CIO Dialogues"
          width={1400}
          height={800}
          priority
          className="hero-image"
        />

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
              ABOUT <span>CIO DIALOGUES</span>
            </h2>

            <p className="aboutsection1-description">
              CIO Dialogues is a powerful recognition platform for ICT brands to promote their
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

      {/* CIO Dialogues Testimonials Section */}
      <section className="dialogues-highlights-section">
        <div className="dialogues-highlights-container">
          <div className="dialogues-highlights-heading">
            <h2>CIO Dialogues</h2>

            <p>
              CIO Dialogues is a dynamic digital platform designed specifically for C-Suite Leaders,
              to engage in peer-to-peer learning and knowledge exchange. It offers insights from
              decision-makers and industry experts across the ICT sector.
            </p>
          </div>

          <div className="dialogues-highlights-grid">
            {testimonialSection?.testimonials.length ? (
              testimonialSection.testimonials.map((testimonial, index) => (
                <DialogueTestimonialCard
                  key={`${testimonial.author}-${index}`}
                  testimonial={testimonial}
                />
              ))
            ) : (
              <p role="status" aria-live="polite">
                {testimonialNotice || 'No testimonials are available.'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Website CTA Section */}
      <section className="website-cta-section">
        <div className="website-cta-container">
          <span className="website-cta-label">Explore More</span>

          <h2>
            Want to Explore the Complete <br />
            <span>CIO Dialogues</span> Experience?
          </h2>

          <p>
            Visit the official CIO Dialogues website to discover award categories, winners, events,
            speakers, partners, photo galleries, videos and much more.
          </p>

          <a
            href="https://cio-dialogues.uatcoremedia.vebsigns.com/"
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
