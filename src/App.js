import { useState, useEffect } from "react";
import { Logo } from "./Logo";

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem("items");
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("failed to retrieve items from local storage");
      return [];
    }
  });

  // adds items to local storage, dependency on items
  useEffect(
    function () {
      try {
        if (items.length) {
          localStorage.setItem("items", JSON.stringify(items));
        } else {
          localStorage.removeItem("items");
        }
      } catch (err) {
        console.error("failed to save items", err);
      }
    },
    [items]
  );

  // add items to packing list
  function handleAddItems(item) {
    setItems((prevItems) => [...prevItems, item]);
  }

  // deletes items to packing list
  function handleDeleteItem(id) {
    setItems((items) => items.filter((item) => item.id !== id));
  }

  // check items
  function handleToggleItem(id) {
    setItems((items) => items.map((item) => (item.id === id ? { ...item, packed: !item.packed } : item)));
  }

  // clear list
  function handleClearList() {
    const confirmed = window.confirm("you will clear your list");
    if (confirmed) {
      setItems([]);
      try {
        localStorage.removeItem("items");
      } catch (err) {
        console.error("failed to remove items", err);
      }
    }
  }

  return (
    <div className='app'>
      <Logo />
      <Form onAddItems={handleAddItems} />
      <PackingList
        items={items}
        onDeleteItem={handleDeleteItem}
        onToggleitem={handleToggleItem}
        onclearList={handleClearList}
      />
      <Stats items={items} />
    </div>
  );
}

function Form({ onAddItems }) {
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState(1);

  function handleSubmit(e) {
    e.preventDefault();

    if (!description) return;
    const newItem = { description, quantity, packed: false, id: Date.now() };

    onAddItems(newItem);

    setDescription("");
    setQuantity(1);
  }

  return (
    <form className='add-form' onSubmit={handleSubmit}>
      <h3>What do you need for your trip</h3>
      <select value={quantity} onChange={(e) => setQuantity(+e.target.value)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
          <option value={num} key={num}>
            {num}
          </option>
        ))}
      </select>
      <input type='text' placeholder='Item' value={description} onChange={(e) => setDescription(e.target.value)} />
      <button>Add </button>
    </form>
  );
}

//accepts 2 props for the general array and the delete function

function PackingList({ items, onDeleteItem, onToggleitem, onclearList }) {
  const [sort, setSort] = useState("input");

  let sortedItems;

  if (sort === "input") sortedItems = items;
  if (sort === "description") sortedItems = items.slice().sort((a, b) => a.description.localeCompare(b.description));
  if (sort === "packed") sortedItems = items.slice();

  return (
    <div className='list'>
      <ul>
        {sortedItems.map((item) => {
          return <Items item={item} key={item.id} onDeleteItem={onDeleteItem} onToggleitem={onToggleitem} />;
        })}
      </ul>

      <div className='actions'>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value='input'>sort by input</option>
          <option value='description'>sort by description</option>
          <option value='packed'>sort by packed status</option>
        </select>

        <button onClick={() => onclearList()}>clear list</button>
      </div>
    </div>
  );
}

// items component accepting 3 props from parent (packing list)
function Items({ item, onDeleteItem, onToggleitem }) {
  return (
    <li>
      <input type='checkbox' value={item.packed} onChange={() => onToggleitem(item.id)} />
      <span style={item.packed ? { textDecoration: "line-through" } : {}}>
        {item.quantity} {item.description}
      </span>
      <button onClick={() => onDeleteItem(item.id)}>❌</button>
    </li>
  );
}

function Stats({ items }) {
  if (!items.length)
    return (
      <p className='stats'>
        <em>let's start packing!</em>
      </p>
    );

  const numItems = items.length;
  const numPacked = items.filter((item) => item.packed).length;
  const percentage = Math.round((numPacked / numItems) * 100);

  return (
    <footer className='stats'>
      <em>
        {percentage === 100
          ? "all set! safe travels"
          : `
        You have ${numItems} items and you already packed ${numPacked} item (${percentage})%`}
      </em>
    </footer>
  );
}
