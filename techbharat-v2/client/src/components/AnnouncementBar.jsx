import { useState } from 'react';

const ANNOUNCEMENTS = [
  '✦ New Batches Starting Soon ✦',
  '🚀 Enroll Now for Summer 2026 ✦',
  '🎯 Free Demo Available ✦',
  '🇮🇳 50,000+ Students Trained ✦',
  '💼 94% Placement Rate ✦',
  '✦ New Batches Starting Soon ✦',
  '🚀 Enroll Now for Summer 2026 ✦',
  '🎯 Free Demo Available ✦',
  '🇮🇳 50,000+ Students Trained ✦',
  '💼 94% Placement Rate ✦',
];

export default function AnnouncementBar() {
  return (
    <div className="announcement-bar">
      <div className="announcement-bar-track">
        {/* Triple repeat for seamless loop */}
        {[0, 1, 2].map(set => (
          <div key={set} className="announcement-bar-set">
            {ANNOUNCEMENTS.map((text, i) => (
              <span key={`${set}-${i}`} className="announcement-bar-item">
                {text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
