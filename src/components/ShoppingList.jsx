function ShoppingList({
  items,
  onRemoveItem,
  onToggleItem,
  onClearList
}) {
  return (
    <div className="shopping-list">
      <div className="shopping-list-header">
        <h2>My Shopping List <span>{items.length}</span></h2>
        {items.length > 0 && (
          <button className="clear-list-button" onClick={onClearList}>
            Clear all
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="empty-shopping">Your shopping list is empty.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <label>
               <input
  type="checkbox"
  checked={item.checked}
  onChange={() => onToggleItem(item.id)}
/>
                <span>{item.name}</span>
              </label>

              <button onClick={() => onRemoveItem(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ShoppingList;