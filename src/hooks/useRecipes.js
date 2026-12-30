import { useState, useEffect } from "react";

const API_ROOT = "https://www.themealdb.com/api/json/v1/1";

async function fetchMeals(path, signal) {
  const response = await fetch(`${API_ROOT}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`Recipe service returned ${response.status} for ${path}.`);
  }
  return response.json();
}

function useRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [categories, setCategories] = useState([]);
  const [catalogAttempt, setCatalogAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchCatalog = async () => {
      try {
        setLoading(true);
        setCatalogLoading(true);
        setCatalogError("");
        const [categoryData, indianData] = await Promise.all([
          fetchMeals("/categories.php", controller.signal),
          fetchMeals("/filter.php?a=India", controller.signal)
        ]);
        const recipeCategories = categoryData.categories || [];
        const indianMeals = indianData.meals || [];
        const indianMealIds = new Set(indianMeals.map((recipe) => recipe.idMeal));
        const recipesById = new Map();

        for (let index = 0; index < recipeCategories.length; index += 4) {
          const batch = recipeCategories.slice(index, index + 4);
          const categoryRecipes = await Promise.all(
            batch.map(async (category) => {
              const data = await fetchMeals(
                `/filter.php?c=${encodeURIComponent(category.strCategory)}`,
                controller.signal
              );
              return (data.meals || []).map((recipe) => ({
                ...recipe,
                strCategory: category.strCategory,
                ...(indianMealIds.has(recipe.idMeal) ? { strArea: "India" } : {})
              }));
            })
          );
          categoryRecipes.flat().forEach((recipe) => {
            recipesById.set(recipe.idMeal, recipe);
          });
        }

        const additionalIndianRecipes = indianMeals
          .filter((recipe) => !recipesById.has(recipe.idMeal))
          .map((recipe) => ({ ...recipe, strCategory: "Indian", strArea: "India" }));
        additionalIndianRecipes.forEach((recipe) => {
          recipesById.set(recipe.idMeal, recipe);
        });

        const allRecipes = [...recipesById.values()];
        const allCategories = recipeCategories.some((category) => category.strCategory === "Indian")
          ? recipeCategories
          : [...recipeCategories, { idCategory: "indian-cuisine", strCategory: "Indian" }];

        if (active) {
          setCategories(allCategories);
          setCatalog(allRecipes);
          setRecipes(allRecipes);
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          console.error("Could not load the complete recipe catalog:", error);
          setCategories([]);
          setCatalog([]);
          setRecipes([]);
          setCatalogError("The recipe catalog could not be loaded. Check your connection and try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
          setCatalogLoading(false);
        }
      }
    };

    fetchCatalog();
    return () => {
      active = false;
      controller.abort();
    };
  }, [catalogAttempt]);

  const searchRecipes = async (query) => {
    if (!query) {
      setRecipes(catalog);
      return;
    }

    setLoading(true);
    try {
      const data = await fetchMeals(
        `/search.php?s=${encodeURIComponent(query)}`
      );
      setRecipes(data.meals || []);
    } catch (error) {
      console.error("Could not search recipes:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const searchByIngredients = async (ingredients) => {
    setLoading(true);
    try {
      const results = await Promise.all(
        ingredients.map(async (ingredient) => {
          const data = await fetchMeals(
            `/filter.php?i=${encodeURIComponent(ingredient)}`
          );
          return data.meals || [];
        })
      );

      const matchingIds = new Set(results[0].map((recipe) => recipe.idMeal));
      results.slice(1).forEach((list) => {
        const ids = new Set(list.map((recipe) => recipe.idMeal));
        matchingIds.forEach((id) => {
          if (!ids.has(id)) matchingIds.delete(id);
        });
      });

      const catalogById = new Map(catalog.map((recipe) => [recipe.idMeal, recipe]));
      const matchingRecipes = results[0]
        .filter((recipe) => matchingIds.has(recipe.idMeal))
        .map((recipe) => catalogById.get(recipe.idMeal) || recipe);
      setRecipes(matchingRecipes);
    } catch (error) {
      console.error("Could not search recipes by ingredients:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  return {
    recipes,
    catalog,
    loading,
    catalogLoading,
    catalogError,
    categories,
    searchRecipes,
    searchByIngredients,
    retryCatalog: () => setCatalogAttempt((attempt) => attempt + 1)
  };
}

export default useRecipes;
