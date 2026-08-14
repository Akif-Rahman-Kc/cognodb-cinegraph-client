import { useState } from 'react';
import { placeholderImage } from '../utils/format.js';

export default function PosterImage({
  src,
  alt,
  className = '',
  width = 400,
  height = 600,
}) {
  const [failed, setFailed] = useState(false);
  const fallback = placeholderImage(alt || 'Poster', width, height);
  const imageSrc = !src || failed ? fallback : src;

  return (
    <img
      src={imageSrc}
      alt={alt || ''}
      loading="lazy"
      className={`bg-cinema-800 object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
