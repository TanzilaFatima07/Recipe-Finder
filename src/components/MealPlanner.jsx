const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEALS = ["Breakfast", "Lunch", "Dinner"];

function MealPlanner({ recipes, plan, onSetMeal, onRemoveMeal, onViewRecipe }) {
  const availableRecipes = [...new Map(
    recipes.map((recipe) => [recipe.idMeal, recipe])
  ).values()];

  return (
    <section className="planner-page">
      <div className="section-heading">
        <span className="eyebrow">A little more organized</span>
        <h2>Your weekly meal plan</h2>
        <p>Pick a recipe for each moment, and make the week feel effortless.</p>
      </div>
      <div className="planner-grid">
        {DAYS.map((day) => (
          <article className="planner-day" key={day}>
            <h3>{day}</h3>
            {MEALS.map((meal) => {
              const slotKey = `${day}-${meal}`;
              const plannedRecipe = plan[slotKey];
              return (
                <div className="planner-slot" key={slotKey}>
                  <span>{meal}</span>
                  {plannedRecipe ? (
                    <div className="planned-meal">
                      <button
                        className="planned-meal-title"
                        onClick={() => onViewRecipe(plannedRecipe.idMeal)}
                      >
                        {plannedRecipe.strMeal}
                      </button>
                      <button
                        className="remove-plan"
                        onClick={() => onRemoveMeal(slotKey)}
                        aria-label={`Remove ${meal.toLowerCase()} on ${day}`}
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <select
                      aria-label={`Choose ${meal.toLowerCase()} for ${day}`}
                      value=""
                      onChange={(event) => {
                        const recipe = availableRecipes.find(
                          (item) => item.idMeal === event.target.value
                        );
                        if (recipe) onSetMeal(slotKey, recipe);
                      }}
                    >
                      <option value="">+ Add a recipe</option>
                      {availableRecipes.map((recipe) => (
                        <option key={recipe.idMeal} value={recipe.idMeal}>
                          {recipe.strMeal}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </article>
        ))}
      </div>
      {availableRecipes.length === 0 && (
        <p className="planner-hint">Search or save a few recipes first to add them to your plan.</p>
      )}
    </section>
  );
}

export default MealPlanner;
