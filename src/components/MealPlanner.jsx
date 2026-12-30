import { useState } from "react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MEALS = ["Breakfast", "Lunch", "Dinner"];

function RecipePicker({ recipes, disabled, day, meal, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const matches = recipes.filter((recipe) =>
    recipe.strMeal.toLowerCase().includes(query.trim().toLowerCase())
  );
  const options = matches.slice(0, 8);

  return (
    <div className="planner-picker">
      <input
        type="search"
        value={query}
        placeholder={disabled ? "Loading recipes…" : "Choose or search recipes"}
        aria-label={`Choose ${meal.toLowerCase()} for ${day}`}
        aria-expanded={open && !disabled}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        disabled={disabled}
      />
      {open && !disabled && (
        <div className="planner-options" role="listbox">
          {options.map((recipe) => (
            <button
              type="button"
              role="option"
              aria-selected="false"
              key={recipe.idMeal}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                onSelect(recipe);
                setQuery("");
                setOpen(false);
              }}
            >
              {recipe.strMeal}
            </button>
          ))}
          {matches.length === 0 && (
            <p>No recipes match that search.</p>
          )}
          {matches.length > options.length && (
            <p>Type more to narrow down the {matches.length} matches.</p>
          )}
        </div>
      )}
    </div>
  );
}

function MealPlanner({
  recipes,
  plan,
  loading,
  error,
  onRetry,
  onSetMeal,
  onRemoveMeal,
  onViewRecipe
}) {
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
      {loading && availableRecipes.length === 0 && (
        <p className="planner-hint" role="status">Loading recipe choices…</p>
      )}
      {error && (
        <div className="planner-error" role="alert">
          <span>{error}</span>
          <button onClick={onRetry}>Retry</button>
        </div>
      )}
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
                    <RecipePicker
                      recipes={availableRecipes}
                      disabled={loading && availableRecipes.length === 0}
                      day={day}
                      meal={meal}
                      onSelect={(recipe) => onSetMeal(slotKey, recipe)}
                    />
                  )}
                </div>
              );
            })}
          </article>
        ))}
      </div>
      {!loading && !error && availableRecipes.length === 0 && (
        <p className="planner-hint">No recipes are available yet. Try Discover and reload the catalog.</p>
      )}
    </section>
  );
}

export default MealPlanner;
