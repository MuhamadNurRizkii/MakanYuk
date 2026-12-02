import React, { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * Komponen bintang rating.
 * - mode "display": hanya menampilkan rating (readonly), dipakai di MenuDetailPage.
 * - mode "input": bisa diklik untuk memilih rating, dipakai di form ulasan.
 */
const StarRating = ({
  rating = 0,
  size = 16,
  interactive = false,
  onChange = () => {},
}) => {
  const [hoverValue, setHoverValue] = useState(0);

  const displayValue = interactive && hoverValue > 0 ? hoverValue : rating;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(displayValue);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            onMouseEnter={() => interactive && setHoverValue(star)}
            onMouseLeave={() => interactive && setHoverValue(0)}
            className={`${interactive ? 'cursor-pointer' : 'cursor-default'} p-0 leading-none`}
            aria-label={`${star} bintang`}
          >
            <Star
              width={size}
              height={size}
              className={filled ? 'fill-luxury-gold text-luxury-gold' : 'fill-transparent text-luxury-gray'}
              strokeWidth={1.5}
            />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
