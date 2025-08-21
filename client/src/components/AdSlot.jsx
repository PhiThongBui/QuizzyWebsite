/* eslint-disable */

import React, { useState } from 'react';
import { Button } from 'antd';

export default function AdSlot({ ad, style, className }) {
  const [visible, setVisible] = useState(true);
  const [imageError, setImageError] = useState(false);

  if (!ad || !visible) return null;

  const isHorizontalBanner = ad.position % 2 === 1;
  const fallbackImage = isHorizontalBanner ? '/images/banner-horizontal.png' : '/images/banner-verticle.png';

  const showFallback = imageError || ad.isActive === false;

  return (
    <div
      className={className}
      style={{
        position: isHorizontalBanner ? 'relative' : 'sticky',
        top: isHorizontalBanner ? undefined : 80,
        ...style,
        width: isHorizontalBanner ? 600 : 200,
        height: isHorizontalBanner ? 100 : 600,
        borderRadius: 10,
        overflow: 'hidden',
        cursor: ad.isActive === false ? 'default' : 'pointer',
        background: '#fff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        margin: isHorizontalBanner ? 'auto' : undefined,
      }}
    >
      {/* Nếu ad bị inactive hoặc lỗi ảnh thì KHÔNG cho click */}
      {showFallback ? (
        <img
          src={fallbackImage}
          alt={ad.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'fill',
            background: '#fff',
            display: 'block',
          }}
        />
      ) : (
        <a
          href={ad.link}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          <img
            src={ad.imageUrl}
            onError={() => setImageError(true)}
            alt={ad.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'fill',
              background: '#fff',
              display: 'block',
            }}
          />
        </a>
      )}
    </div>
  );
}
