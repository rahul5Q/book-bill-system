// app.js

let inventory = [];

// DOM refs
const bookForm = document.getElementById('bookForm');
const bookListBody = document.getElementById('bookListBody');
const searchBar = document.getElementById('searchBar');
const noBooksMessage = document.getElementById('noBooksMessage');

const titleEl = document.getElementById('title');
const authorEl = document.getElementById('author');
const isbnEl = document.getElementById('isbn');
const priceEl = document.getElementById('price');
const quantityEl = document.getElementById('quantity');

// --- LOCAL STORAGE ---
function saveInventory() {
  try {
    localStorage.setItem('bookshopInventory', JSON.stringify(inventory));
  } catch (e) {
    displayMessage('Error: Could not save data. Check browser settings.', 'error');
    console.error('saveInventory error', e);
  }
}

function loadInventory() {
  const stored = localStorage.getItem('bookshopInventory');
  if (stored) {
    try {
      inventory = JSON.parse(stored) || [];
    } catch (e) {
      console.error('Error parsing stored inventory', e);
      inventory = [];
    }
  } else {
    inventory = [];
  }
  renderBookList(inventory);
}

// --- RENDER BOOKS ---
function renderBookList(books) {
  bookListBody.innerHTML = '';

  if (!Array.isArray(books) || books.length === 0) {
    noBooksMessage.classList.remove('hidden');
    return;
  }
  noBooksMessage.classList.add('hidden');

  books.forEach(book => {
    const row = document.createElement('tr');
    row.className = 'hover:bg-gray-50 transition duration-100';

    const price = isNaN(parseFloat(book.price)) ? '0.00' : parseFloat(book.price).toFixed(2);
    const safeIsbn = String(book.isbn || '').replace(/'/g, "\\'");

    row.innerHTML = `
      <td class="text-gray-900 font-medium">${escapeHtml(book.title)}</td>
      <td class="text-gray-600">${escapeHtml(book.author)}</td>
      <td class="font-mono text-sm text-gray-700">${escapeHtml(book.isbn)}</td>
      <td class="text-green-600 font-semibold">$${price}</td>
      <td class="text-center font-medium">${escapeHtml(book.quantity)}</td>
      <td>
        <button onclick="deleteBook('${safeIsbn}')"
          class="bg-red-500 text-white text-xs font-semibold py-2 px-4 rounded-lg hover:bg-red-600 transition">
          Delete
        </button>
      </td>
    `;
    bookListBody.appendChild(row);
  });
}

// small helper to avoid XSS when inserting user-supplied text into innerHTML
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// --- CRUD OPERATIONS ---
function addBook(e) {
  e.preventDefault();

  const title = titleEl.value.trim();
  const author = authorEl.value.trim();
  const isbn = isbnEl.value.trim();
  const price = parseFloat(priceEl.value);
  const quantity = parseInt(quantityEl.value, 10);

  if (!title || !author || !isbn || isNaN(price) || isNaN(quantity)) {
    displayMessage('Please fill all fields correctly.', 'error');
    return;
  }

  if (inventory.some(b => String(b.isbn).toLowerCase() === isbn.toLowerCase())) {
    displayMessage(`Error: A book with ISBN ${isbn} already exists.`, 'error');
    return;
  }

  inventory.push({ title, author, isbn, price, quantity });
  saveInventory();
  renderBookList(inventory);
  bookForm.reset();
  titleEl.focus();
  displayMessage('Book added successfully!', 'success');
}

function deleteBook(isbn) {
  if (!confirm(`Delete book with ISBN ${isbn}?`)) return;

  const before = inventory.length;
  inventory = inventory.filter(b => String(b.isbn) !== String(isbn));

  if (inventory.length < before) {
    saveInventory();
    renderBookList(inventory);
    displayMessage('Book deleted successfully.', 'success');
  } else {
    displayMessage('Error: Book not found.', 'error');
  }
}

// --- FILTER / SEARCH ---
function filterBooks() {
  const term = (searchBar.value || '').toLowerCase().trim();
  const filtered = inventory.filter(book =>
    String(book.title || '').toLowerCase().includes(term) ||
    String(book.author || '').toLowerCase().includes(term) ||
    String(book.isbn || '').toLowerCase().includes(term)
  );
  renderBookList(filtered);

  if (filtered.length === 0) {
    noBooksMessage.textContent = 'No matching books found.';
    noBooksMessage.classList.remove('hidden');
  } else {
    noBooksMessage.textContent = 'Your inventory is empty. Add a book above!';
  }
}

// --- UI MESSAGE ---
function displayMessage(message, type) {
  let msgBox = document.getElementById('appMessage');
  if (!msgBox) {
    msgBox = document.createElement('div');
    msgBox.id = 'appMessage';
    document.body.appendChild(msgBox);
  }

  msgBox.className =
    'fixed top-4 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-lg text-white font-semibold shadow-xl z-50 transition-all';
  msgBox.textContent = message;
  msgBox.style.backgroundColor = type === 'error' ? '#ef4444' :
                                 type === 'success' ? '#10b981' : '#6366f1';

  // fade out & remove after display
  setTimeout(() => {
    msgBox.remove();
  }, 3500);
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
  bookForm.addEventListener('submit', addBook);
  searchBar.addEventListener('input', filterBooks);
  loadInventory();
});
