
function RecipeCard({
  recipe,
  onBookmark,
  isBookmarked,
  onViewDetails,
  rating = 0
}) {
  return (
    <div className="recipe-card">
      <div className="card-image-wrap">
        <img src={recipe.strMealThumb} alt={recipe.strMeal} />
        <button
          className={`bookmark-button ${isBookmarked ? "bookmarked" : ""}`}
          onClick={() => onBookmark(recipe)}
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark recipe"}
          title={isBookmarked ? "Remove bookmark" : "Bookmark recipe"}
        >
          {isBookmarked ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-content">
        <span className="recipe-category">{recipe.strCategory}</span>
        <h3>{recipe.strMeal}</h3>
        {rating > 0 && <span className="card-rating">{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>}
        <button className="view-button" onClick={() => onViewDetails(recipe.idMeal)}>
          View Recipe <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

export default RecipeCard;
