/* eslint-disable */
import React, { useState } from 'react';
import { Modal } from 'antd';

export default function PopupAd({ ad, visible, onClose }) {
  const [imageError, setImageError] = useState(false);

  if (!ad) return null;

  const fallbackImage = '/images/banner-popup.png';

  const handleImageError = () => {
    setImageError(true);
  };

  const finalImage = imageError ? fallbackImage : ad.imageUrl;
  const linkHref = imageError ? undefined : ad.link;

  return (
    <Modal
      open={visible}
      footer={null}
      onCancel={onClose}
      centered
      width={600}
      styles={{
        body: {
          padding: 0,
          margin: 0,
        },
        content: {
          padding: 0,
          backgroundColor: 'transparent',
        },
      }}
      className="popup-ad-modal"
    >
      <a
        href={linkHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!linkHref) e.preventDefault();
        }}
      >
        <img
          src={finalImage}
          alt={ad.title}
          onError={handleImageError}
          style={{
            width: '100%',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </a>
    </Modal>
  );
}
