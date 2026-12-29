
import RecipeCard from "./RecipeCard";

function RecipeGrid({
  recipes,
  bookmarks,
  onBookmark,
  onViewDetails,
  ratings = {}
}) {
  return (
    <div className="recipe-grid">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.idMeal}
          recipe={recipe}
          onBookmark={onBookmark}
          isBookmarked={bookmarks.some(
            (item) => item.idMeal === recipe.idMeal
          )}
          onViewDetails={onViewDetails}
          rating={ratings[recipe.idMeal]?.rating || 0}
        />
      ))}
    </div>
  );
}

export default RecipeGrid;
