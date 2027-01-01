import { useEffect, useState } from 'react'
import { getTotal } from './calc'
import ReportBug from './ReportBug'

const startItems = [
  { id: 1, name: 'Notebook', price: 50, quantity: 3 },
  { id: 2, name: 'Pen', price: 10, quantity: 5 },
]

function loadItems() {
  try {
    return JSON.parse(sessionStorage.getItem('items')) || startItems
  } catch {
    return startItems
  }
}

export default function App() {
  const [items, setItems] = useState(loadItems)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('1')

  useEffect(() => {
    sessionStorage.setItem('items', JSON.stringify(items))
  }, [items])

  function addItem(e) {
    e.preventDefault()
    if (!name.trim() || Number(price) <= 0 || Number(quantity) <= 0) return
    setItems([...items, {
      id: Date.now(),
      name: name.trim(),
      price: Number(price),
      quantity: Number(quantity),
    }])
    setName('')
    setPrice('')
    setQuantity('1')
  }

  return (
    <main>
      <h1>Expense list</h1>

      <form onSubmit={addItem}>
        <input placeholder="Item name" value={name} onChange={e => setName(e.target.value)} />
        <input type="number" placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} />
        <input type="number" placeholder="Qty" value={quantity} onChange={e => setQuantity(e.target.value)} />
        <button>Add item</button>
      </form>

      <table>
        <thead>
          <tr><th>Item</th><th>Price</th><th>Qty</th><th>Amount</th></tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>₹{item.price}</td>
              <td>{item.quantity}</td>
              <td>₹{item.price * item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Total: ₹{getTotal(items)}</h2>
      <ReportBug />
    </main>
  )
}
