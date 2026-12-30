import { useEffect, useMemo, useState } from "react";
import SearchBar from "./components/SearchBar";
import RecipeGrid from "./components/RecipeGrid";
import CategoryFilter from "./components/CategoryFilter";
import RecipeDetails from "./components/RecipeDetails";
import IngredientSearch from "./components/IngredientSearch";
import MealPlanner from "./components/MealPlanner";
import Dashboard from "./components/Dashboard";
import useRecipes from "./hooks/useRecipes";
import "./App.css";
import ShoppingList from "./components/ShoppingList";

const FOOD_QUOTES = [
  "Buttery, golden, and still warm from the pan.",
  "A little garlic, a squeeze of lemon, a whole lot of joy.",
  "Here’s to crisp edges, soft centers, and second helpings.",
  "Let something delicious simmer its way into your day.",
  "Roasted, fragrant, and best shared around the table.",
  "Good food starts with a pinch of curiosity.",
  "Fresh herbs, warm bread, and nowhere else to be.",
  "Make room for one more bite."
];

function readSavedValue(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.warn(`Could not read saved ${key} data:`, error);
    return fallback;
  }
}

function App() {
  const {
    recipes,
    catalog,
    loading,
    catalogLoading,
    catalogError,
    categories,
    searchRecipes,
    searchByIngredients,
    retryCatalog
  } = useRecipes();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeTab, setActiveTab] = useState("recipes");
  const [shoppingList, setShoppingList] = useState(() => readSavedValue("shoppingList", []));
  const [bookmarks, setBookmarks] = useState(() => readSavedValue("bookmarks", []));
  const [ratings, setRatings] = useState(() => readSavedValue("recipeReviews", {}));
  const [mealPlan, setMealPlan] = useState(() => readSavedValue("mealPlan", {}));
  const [theme, setTheme] = useState(() => readSavedValue("recipeTheme", "light"));
  const [quoteIndex, setQuoteIndex] = useState(
    () => Math.floor(Math.random() * FOOD_QUOTES.length)
  );
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);

  const filteredRecipes = selectedCategory === "All"
    ? recipes
    : selectedCategory === "Indian"
      ? recipes.filter((recipe) => recipe.strArea === "India")
      : recipes.filter((recipe) => recipe.strCategory === selectedCategory);
  const displayedRecipes = activeTab === "bookmarks" ? bookmarks : filteredRecipes;
  const allRecipes = useMemo(
    () => [...new Map([...catalog, ...bookmarks].map((recipe) => [recipe.idMeal, recipe])).values()],
    [catalog, bookmarks]
  );
  const featuredRecipe = bookmarks[0] || recipes[0];

  useEffect(() => {
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);
  useEffect(() => {
    localStorage.setItem("shoppingList", JSON.stringify(shoppingList));
  }, [shoppingList]);
  useEffect(() => {
    localStorage.setItem("recipeReviews", JSON.stringify(ratings));
  }, [ratings]);
  useEffect(() => {
    localStorage.setItem("mealPlan", JSON.stringify(mealPlan));
  }, [mealPlan]);
  useEffect(() => {
    localStorage.setItem("recipeTheme", JSON.stringify(theme));
    document.body.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setQuoteIndex((currentIndex) => {
        const nextQuotes = FOOD_QUOTES
          .map((quote, index) => index)
          .filter((index) => index !== currentIndex);
        return nextQuotes[Math.floor(Math.random() * nextQuotes.length)];
      });
    }, 7000);

    return () => window.clearInterval(intervalId);
  }, []);

  const handleBookmark = (recipe) => {
    setBookmarks((previous) => previous.some((item) => item.idMeal === recipe.idMeal)
      ? previous.filter((item) => item.idMeal !== recipe.idMeal)
      : [...previous, recipe]);
  };

  const handleAddToShoppingList = (ingredient) => {
    setShoppingList((previous) => previous.some((item) => item.name.toLowerCase() === ingredient.toLowerCase())
      ? previous
      : [...previous, { id: Date.now() + Math.random(), name: ingredient, checked: false }]);
  };

  const handleSaveReview = (recipe, review) => {
    setRatings((previous) => ({
      ...previous,
      [recipe.idMeal]: {
        ...review,
        name: recipe.strMeal,
        updatedAt: new Date().toISOString()
      }
    }));
  };

  const handleSearchByIngredients = async (ingredients) => {
    setSelectedCategory("All");
    setActiveTab("recipes");
    await searchByIngredients(ingredients);
  };

  const handleViewDetails = (recipeId) => setSelectedRecipeId(recipeId);
  const changeTab = (tab) => {
    setSelectedRecipeId(null);
    setActiveTab(tab);
  };
  const handleSetMeal = (slot, recipe) => {
    setMealPlan((previous) => ({ ...previous, [slot]: recipe }));
  };

  if (selectedRecipeId) {
    return (
      <div className="app">
        <RecipeDetails
          recipeId={selectedRecipeId}
          onBack={() => setSelectedRecipeId(null)}
          onAddToShoppingList={handleAddToShoppingList}
          savedReview={ratings[selectedRecipeId]}
          onSaveReview={handleSaveReview}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Cook something wonderful</span>
          <h1>Recipe <em>Finder</em></h1>
          <p className="hero-quote" key={quoteIndex}>
            <span aria-live="polite">“{FOOD_QUOTES[quoteIndex]}”</span>
          </p>
        </div>
        <div className="hero-actions">
          <button
            className="theme-toggle"
            onClick={() => setTheme((previous) => previous === "light" ? "dark" : "light")}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? "☾ Dark mode" : "☀ Light mode"}
          </button>
          <div className="hero-art" aria-hidden="true">
            <span>🍓</span><span>🥑</span><span>🍋</span>
          </div>
        </div>
      </header>

      <nav className="main-nav" aria-label="Main navigation">
        {[
          ["recipes", "Discover"],
          ["bookmarks", `Saved (${bookmarks.length})`],
          ["planner", "Meal planner"],
          ["dashboard", "My kitchen"]
        ].map(([tab, label]) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => changeTab(tab)}
          >
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "recipes" && (
        <>
          <SearchBar disabled={loading} onSearch={(query) => {
            setSelectedCategory("All");
            searchRecipes(query);
          }} />
          <IngredientSearch onSearch={handleSearchByIngredients} loading={loading} />

          <ShoppingList
            items={shoppingList}
            onRemoveItem={(id) => setShoppingList((previous) => previous.filter((item) => item.id !== id))}
            onToggleItem={(id) => setShoppingList((previous) =>
              previous.map((item) => item.id === id ? { ...item, checked: !item.checked } : item)
            )}
            onClearList={() => setShoppingList([])}
          />

          {featuredRecipe && (
            <section className="featured-recipe">
              <img src={featuredRecipe.strMealThumb} alt="" />
              <div>
                <span className="eyebrow">A little inspiration</span>
                <h2>{featuredRecipe.strMeal}</h2>
                <p>{featuredRecipe.strCategory} · A lovely place to start cooking today.</p>
                <button onClick={() => handleViewDetails(featuredRecipe.idMeal)}>Explore this recipe →</button>
              </div>
              <span className="featured-sparkle" aria-hidden="true">✦</span>
            </section>
          )}

          <div className="browse-heading">
            <div>
              <span className="eyebrow">The good stuff</span>
              <h2>Find your next favorite</h2>
            </div>
            <span className="recipe-count">{loading ? "Finding recipes..." : `${displayedRecipes.length} recipes`}</span>
          </div>
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
          {loading ? (
            <p className="empty-state">Gathering something delicious…</p>
          ) : displayedRecipes.length ? (
            <RecipeGrid
              recipes={displayedRecipes}
              bookmarks={bookmarks}
              onBookmark={handleBookmark}
              onViewDetails={handleViewDetails}
              ratings={ratings}
            />
          ) : (
            <p className="empty-state">
              No recipes found. Try another dish or search with fewer ingredients.
            </p>
          )}
        </>
      )}

      {activeTab === "bookmarks" && (
        <section>
          <div className="section-heading">
            <span className="eyebrow">Your personal collection</span>
            <h2>Saved recipes</h2>
            <p>All the dishes you want to make again.</p>
          </div>
          {bookmarks.length ? (
            <RecipeGrid
              recipes={bookmarks}
              bookmarks={bookmarks}
              onBookmark={handleBookmark}
              onViewDetails={handleViewDetails}
              ratings={ratings}
            />
          ) : <p className="empty-state">No saved recipes yet. Bookmark a recipe to keep it close.</p>}
        </section>
      )}

      {activeTab === "planner" && (
        <MealPlanner
          recipes={allRecipes}
          plan={mealPlan}
          loading={catalogLoading}
          error={catalogError}
          onRetry={retryCatalog}
          onSetMeal={handleSetMeal}
          onRemoveMeal={(slot) => setMealPlan((previous) => {
            const nextPlan = { ...previous };
            delete nextPlan[slot];
            return nextPlan;
          })}
          onViewRecipe={handleViewDetails}
        />
      )}

      {activeTab === "dashboard" && (
        <Dashboard
          bookmarks={bookmarks}
          ratings={ratings}
          plan={mealPlan}
          onBookmark={handleBookmark}
          onViewRecipe={handleViewDetails}
          onNavigate={changeTab}
        />
      )}
    </div>
  );
}

export default App;
