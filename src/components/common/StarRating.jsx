import { Star } from "lucide-react";

/**
 * Read-only when `handleRatingChange` is not given, otherwise an input where
 * the user can click a star (1-5).
 */
const StarRating = ({ rating = 0, handleRatingChange, size = "md" }) => {
  const dimension = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const editable = Boolean(handleRatingChange);

  return (
    <div
      className="flex items-center gap-0.5"
      role={editable ? "radiogroup" : "img"}
      aria-label={editable ? "Your rating" : `Rated ${rating} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        const icon = (
          <Star
            className={`${dimension} ${
              filled
                ? "fill-yellow-400 text-yellow-400"
                : "fill-transparent text-neutral-300"
            }`}
            aria-hidden="true"
          />
        );

        return editable ? (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === rating}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => handleRatingChange(star)}
            className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          >
            {icon}
          </button>
        ) : (
          <span key={star}>{icon}</span>
        );
      })}
    </div>
  );
};

export default StarRating;
