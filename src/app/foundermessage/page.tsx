'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';

export default function FoundersMessage() {
  const router = useRouter();
  const sectionRef = useScrollAnimation<HTMLDivElement>({
    animationClass: 'animate-fade-in-up',
    initialTransform: 'translateY(40px)',
  });

  return (
    <section ref={sectionRef} className="founder-message-section">
      <div className="founder-message-container">
        {/* LEFT SIDE IMAGE */}
        <div className="founder-image-wrapper">
          <div className="founder-image-frame">
            <Image
              src="/assets/team/AnoopMathur1.png"
              alt="Anoop Mathur - Founder"
              width={500}
              height={500}
              className="founder-image"
              priority
            />
          </div>
        </div>

        {/* RIGHT SIDE CONTENT */}
        <div className="founder-content">
          {/* LABEL */}
          <div className="founder-label">
            <span className="founder-label-icon">♟</span>
            <span className="founder-label-text">Founder’s Message</span>
          </div>

          {/* TITLE */}
          {/* <h2 className="founder-title">
            Building Connections in a<br />
            <span>Digital World.</span>
          </h2> */}

          {/* DESCRIPTION */}
          <p className="founder-description">
            At CXO Capital, we are steadfast in our belief that true innovation is born from
            collaboration. This platform is curated specifically for ICT leaders to connect,
            exchange insights and collectively shape the future of technology in the Middle East.
          </p>

          <p className="founder-description">
            Our mission is to foster a dynamic ecosystem where CXOs, industry titans and visionary
            startups come together to spearhead transformative growth and drive technological
            advancement. In an era of rapid change, our goal is to empower the ICT community to
            navigate the complexities of the digital age. We are committed to ensuring that every
            challenge is met with strategic foresight and collective expertise.
          </p>

          {/* QUOTE */}
          {/* <blockquote className="founder-quote">
            <p>
              “We innovate to build relationships that deliver exceptional
              results, every single time.”
            </p>
          </blockquote> */}

          {/* READ MORE */}
          {/* <div className="founder-readmore-wrap">
            <Link href="/aboutus" className="founder-readmore-btn">
              Read more
            </Link>
          </div> */}

          {/* AUTHOR */}
          <div className="founder-author">
            <h3>Anoop Mathur</h3>

            <div className="founder-author-details">
              <span>Founder, CORE MEDIA</span>

              <Link
                href="https://www.linkedin.com/in/mathuranoop"
                target="_blank"
                rel="noopener noreferrer"
                className="founder-linkedin"
                aria-label="Anoop Mathur LinkedIn profile"
                title="View LinkedIn Profile"
              >
                in
              </Link>
            </div>
          </div>

          {/* BUTTON */}
          <div className="founder-actions">
            <button type="button" className="founder-back-btn" onClick={() => router.back()}>
              <ArrowLeft size={18} />
              <span>Back</span>
            </button>
            <Link href="/#contact-section" className="founder-btn">
              <span>Partner With Us</span>
              <div className="founder-btn-icon">
                <ArrowUpRight size={22} />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
