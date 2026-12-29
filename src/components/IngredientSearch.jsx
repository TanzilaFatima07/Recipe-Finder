import { useState } from "react";

function IngredientSearch({ onSearch, loading }) {
  const [ingredients, setIngredients] = useState("");

  const submitSearch = (event) => {
    event.preventDefault();
    const values = ingredients
      .split(",")
      .map((ingredient) => ingredient.trim())
      .filter(Boolean);

    if (values.length) {
      onSearch(values);
    }
  };

  return (
    <form className="ingredient-search" onSubmit={submitSearch}>
      <div>
        <span className="eyebrow">What's in your kitchen?</span>
        <p>Find a recipe by ingredients you already have.</p>
      </div>
      <input
        value={ingredients}
        onChange={(event) => setIngredients(event.target.value)}
        placeholder="Try: chicken, lemon, rice"
        aria-label="Ingredients to search"
      />
      <button type="submit" disabled={loading || !ingredients.trim()}>
        {loading ? "Finding..." : "Find recipes"}
      </button>
    </form>
  );
}

export default IngredientSearch;
