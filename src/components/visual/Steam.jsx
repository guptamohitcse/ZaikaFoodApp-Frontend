import React from 'react';
import './Steam.css';

/**
 * Rising steam wisps (CSS-only) for biryani card
 */
export const Steam = () => {
  return (
    <div className="steam-wrapper" aria-hidden="true">
      <span className="steam-wisp wisp-1" />
      <span className="steam-wisp wisp-2" />
      <span className="steam-wisp wisp-3" />
      <span className="steam-wisp wisp-4" />
      <span className="steam-wisp wisp-5" />
    </div>
  );
};

export default Steam;
