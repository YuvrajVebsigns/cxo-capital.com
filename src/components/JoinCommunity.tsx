'use client';

import Link from 'next/link';
import { ArrowUpRight, Users } from 'lucide-react';

export default function JoinCommunity() {
  return (
    <section className="join-community-section">
      <div className="join-community-container">
        <div className="join-community-content">
          <span className="join-community-eyebrow">BE PART OF SOMETHING BIGGER</span>

          <div className="join-community-icon">
            <Users size={28} strokeWidth={1.7} />
          </div>

          <h2>
            Join the <span>Community</span>
          </h2>

          <p>
            CXO Capital is THE Hub where innovation meets opportunity. We understand the challenges
            that both CXOs and Enterprises face in today’s fast-paced technological landscape. And
            we’re here to turn those challenges into growth opportunities.
          </p>

          <Link href="/join-the-community/cxo-connect" className="join-community-button">
            Join Us
            <ArrowUpRight size={19} />
          </Link>
        </div>

        <div className="join-community-visual">
          <div className="join-community-circle join-community-circle-one" />
          <div className="join-community-circle join-community-circle-two" />

          <div className="join-community-visual-content">
            <span>CONNECT</span>
            <span className="join-community-cross">+</span>
            <span>COLLABORATE</span>
            <span className="join-community-cross">+</span>
            <span>GROW</span>
          </div>

          <div className="join-community-bottom-label">THE CXO CAPITAL NETWORK</div>
        </div>
      </div>
    </section>
  );
}
