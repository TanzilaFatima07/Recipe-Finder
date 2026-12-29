import RecipeGrid from "./RecipeGrid";

function Dashboard({ bookmarks, ratings, plan, onBookmark, onViewRecipe, onNavigate }) {
  const plannedMeals = Object.values(plan).filter(Boolean);
  const ratedRecipes = Object.entries(ratings)
    .filter(([, details]) => details.rating > 0)
    .sort((a, b) => new Date(b[1].updatedAt) - new Date(a[1].updatedAt));
  const averageRating = ratedRecipes.length
    ? (ratedRecipes.reduce((total, [, details]) => total + details.rating, 0) / ratedRecipes.length).toFixed(1)
    : "—";

  return (
    <section className="dashboard-page">
      <div className="section-heading">
        <span className="eyebrow">Your kitchen, at a glance</span>
        <h2>Your cooking dashboard</h2>
        <p>A cozy little home for the recipes and plans you love.</p>
      </div>
      <div className="dashboard-stats">
        <button onClick={() => onNavigate("bookmarks")}>
          <strong>{bookmarks.length}</strong><span>Saved recipes</span>
        </button>
        <button onClick={() => onNavigate("planner")}>
          <strong>{plannedMeals.length}</strong><span>Planned meals</span>
        </button>
        <div><strong>{averageRating}</strong><span>Average rating</span></div>
      </div>
      <div className="dashboard-columns">
        <section className="dashboard-panel">
          <div className="panel-title">
            <h3>Coming up this week</h3>
            <button onClick={() => onNavigate("planner")}>Open planner →</button>
          </div>
          {plannedMeals.length ? (
            <ul className="dashboard-plan-list">
              {Object.entries(plan).filter(([, recipe]) => recipe).slice(0, 5).map(([slot, recipe]) => (
                <li key={slot}>
                  <span>{slot.replace("-", " · ")}</span>
                  <button onClick={() => onViewRecipe(recipe.idMeal)}>{recipe.strMeal}</button>
                </li>
              ))}
            </ul>
          ) : <p>Your week is a blank canvas. Add a meal in the planner.</p>}
        </section>
        <section className="dashboard-panel">
          <div className="panel-title"><h3>Recent ratings</h3></div>
          {ratedRecipes.length ? (
            <ul className="rating-history">
              {ratedRecipes.slice(0, 5).map(([id, details]) => (
                <li key={id}>
                  <button onClick={() => onViewRecipe(id)}>{details.name || "Recipe"}</button>
                  <span aria-label={`${details.rating} out of 5 stars`}>{"★".repeat(details.rating)}{"☆".repeat(5 - details.rating)}</span>
                </li>
              ))}
            </ul>
          ) : <p>Rate a recipe you’ve cooked to see it here.</p>}
        </section>
      </div>
      <div className="panel-title dashboard-saved-title">
        <h3>Your saved recipes</h3>
        <button onClick={() => onNavigate("bookmarks")}>See all →</button>
      </div>
      {bookmarks.length ? (
        <RecipeGrid
          recipes={bookmarks.slice(0, 3)}
          bookmarks={bookmarks}
          onBookmark={onBookmark}
          onViewDetails={onViewRecipe}
          ratings={ratings}
        />
      ) : (
        <p className="dashboard-empty">Bookmark recipes to start your personal collection.</p>
      )}
    </section>
  );
}

export default Dashboard;
