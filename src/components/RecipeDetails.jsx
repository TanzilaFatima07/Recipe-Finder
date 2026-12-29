
import { useState, useEffect } from "react";

function RecipeDetails({
  recipeId,
  onBack,
  onAddToShoppingList,
  savedReview,
  onSaveReview
}) {
    
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkedIngredients, setCheckedIngredients] = useState([]);
  const [rating, setRating] = useState(savedReview?.rating || 0);
  const [notes, setNotes] = useState(savedReview?.notes || "");
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${recipeId}`
        );

        const data = await response.json();

        setCheckedIngredients([]);
        setRecipe(data.meals ? data.meals[0] : null);
      } catch (error) {
        console.log("Error fetching recipe details:", error);
        setRecipe(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeDetails();
  }, [recipeId]);

  const handleIngredientCheck = (index) => {
  setCheckedIngredients((previous) =>
    previous.includes(index)
      ? previous.filter((item) => item !== index)
      : [...previous, index]
  );
};

  if (loading) {
    return <p>Loading recipe details...</p>;
  }

  if (!recipe) {
    return (
      <div className="recipe-details">
        <button onClick={onBack}>← Back to recipes</button>
        <p>Recipe details not found. Please try another recipe.</p>
      </div>
    );
  }

  // Get ingredients and measurements
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = recipe[`strIngredient${i}`];
    const measure = recipe[`strMeasure${i}`];

    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient,
        measure
      });
    }
  }

  return (
    <div className="recipe-details">

      <button onClick={onBack}>
        ← Back to Recipes
      </button>
      <button className="print-button" onClick={() => window.print()}>
        Print recipe
      </button>

      <h1>{recipe.strMeal}</h1>

      <img
        src={recipe.strMealThumb}
        alt={recipe.strMeal}
        className="details-image"
      />

      <p><strong>Category:</strong> {recipe.strCategory}</p>

      <p><strong>Cuisine:</strong> {recipe.strArea}</p>

      <hr />

      
<h2>Ingredients</h2>

<button
  className="add-ingredients-button"
  onClick={() => {
    ingredients.forEach((item) => {
      onAddToShoppingList(item.ingredient);
    });
  }}
>
  Add All Ingredients to Shopping List
</button>

<div className="ingredient-progress">
  <p>
    Ingredients collected:{" "}
    {checkedIngredients.length} / {ingredients.length}
  </p>

  <div className="progress-bar">
    <div
      className="progress-fill"
      style={{
        width: `${
          ingredients.length === 0
            ? 0
            : (checkedIngredients.length / ingredients.length) * 100
        }%`
      }}
    ></div>
  </div>
</div>

<ul className="ingredient-list">
  {ingredients.map((item, index) => (
    <li key={index}>
      <label>
        <input
          type="checkbox"
          checked={checkedIngredients.includes(index)}
          onChange={() => handleIngredientCheck(index)}
        />

        <span>
          {item.ingredient} - {item.measure}
        </span>
      </label>
    </li>
  ))}
</ul>


      <hr />

      <h2>Cooking Instructions</h2>

      <p className="instructions">
        {recipe.strInstructions}
      </p>

      {recipe.strYoutube && (
        <a
          href={recipe.strYoutube}
          target="_blank"
          rel="noreferrer"
        >
          Watch Cooking Tutorial
        </a>
      )}

      <section className="recipe-review">
        <h2>Your cooking notes & rating</h2>
        <p>How did it turn out? Save a rating and a note for next time.</p>
        <div className="star-rating" role="group" aria-label="Rate this recipe">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={star <= rating ? "selected" : ""}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-pressed={rating === star}
            >
              ★
            </button>
          ))}
          <span>{rating ? `${rating} / 5` : "Not rated yet"}</span>
        </div>
        <label className="notes-label" htmlFor="recipe-notes">Personal notes</label>
        <textarea
          id="recipe-notes"
          value={notes}
          onChange={(event) => {
            setNotes(event.target.value);
            setSavedMessage("");
          }}
          placeholder="What would you change next time? Add your own tips..."
          rows="4"
        />
        <div className="review-actions">
          <button
            className="save-review-button"
            onClick={() => {
              onSaveReview(recipe, { rating, notes });
              setSavedMessage("Your notes and rating are saved.");
            }}
          >
            Save notes & rating
          </button>
          {savedMessage && <span role="status">{savedMessage}</span>}
        </div>
      </section>

    </div>
  );
}

export default RecipeDetails;
