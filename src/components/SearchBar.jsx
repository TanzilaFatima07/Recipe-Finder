import { useState } from "react";

function SearchBar({ onSearch, disabled = false }) {
  const [query, setQuery] = useState("");

  const handleSearch = () => {
    onSearch(query.trim());
  };

  return (
    <form
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault();
        handleSearch();
      }}
    >
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        placeholder="Search recipes, ingredients..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search recipes"
        disabled={disabled}
      />
      {query && (
        <button
          type="button"
          className="clear-search"
          disabled={disabled}
          onClick={() => {
            setQuery("");
            onSearch("");
          }}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
      <button type="submit" className="search-button" disabled={disabled}>Search</button>
    </form>
  );
}

export default SearchBar;

