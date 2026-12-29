
function CategoryFilter({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="category-filter">
      <button
        onClick={() => onSelectCategory("All")}
        className={selectedCategory === "All" ? "active" : ""}
      >
        All
      </button>

      {categories.map((category) => (
        <button
          key={category.idCategory}
          onClick={() => onSelectCategory(category.strCategory)}
          className={
            selectedCategory === category.strCategory ? "active" : ""
          }
        >
          {category.strCategory}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
