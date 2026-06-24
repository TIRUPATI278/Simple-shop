// Shared frontend logic for product listing, product details, and cart
const api = {
  list: () => fetch('/api/products').then(r => r.json()),
  get: id => fetch(`/api/products/${id}`).then(r => r.json()),
  order: payload => fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}).then(r => r.json())
};

function cartKey(){return 'simple-shop-cart'}
function readCart(){return JSON.parse(localStorage.getItem(cartKey())||'[]')}
function writeCart(c){localStorage.setItem(cartKey(),JSON.stringify(c));updateCartCount();}
function updateCartCount(){const el=document.getElementById('cart-count'); if(el) el.textContent = readCart().reduce((s,i)=>s+i.quantity,0)}

// Index page render
async function renderIndex(){
  const listEl = document.getElementById('products');
  if(!listEl) return;
  const products = await api.list();
  listEl.innerHTML = products.map(p=>`
    <div class="card">
      <img src="${p.image||'/images/placeholder.svg'}" alt="">
      <h3>${p.name}</h3>
      <p>$${p.price.toFixed(2)}</p>
      <p><a href="/product.html?id=${p.id}">Details</a></p>
      <button data-id="${p.id}">Add to cart</button>
    </div>
  `).join('');
  listEl.querySelectorAll('button[data-id]').forEach(b=>b.addEventListener('click',()=>{
    const id = parseInt(b.getAttribute('data-id'),10);
    addToCart(id,1);
  }));
}

// Product page render
async function renderProduct(){
  const productEl = document.getElementById('product');
  if(!productEl) return;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  if(!id) { productEl.textContent = 'No product specified'; return; }
  const p = await api.get(id);
  productEl.innerHTML = `
    <div class="card">
      <img src="${p.image||'/images/placeholder.svg'}" alt="">
      <h2>${p.name}</h2>
      <p>$${p.price.toFixed(2)}</p>
      <p>${p.description}</p>
      <label>Quantity <input id="qty" type="number" value="1" min="1" style="width:60px"></label>
      <button id="add">Add to cart</button>
    </div>
  `;
  document.getElementById('add').addEventListener('click',()=>{
    const q = parseInt(document.getElementById('qty').value,10) || 1;
    addToCart(p.id,q,p);
  });
}

function addToCart(id, quantity, productData){
  const cart = readCart();
  const existing = cart.find(i=>i.id===id);
  if(existing) existing.quantity += quantity; else cart.push({ id, quantity, name: productData ? productData.name : null, price: productData ? productData.price : null });
  writeCart(cart);
}

// Cart page render
function renderCart(){
  const el = document.getElementById('cart');
  if(!el) return;
  const cart = readCart();
  if(cart.length===0){ el.innerHTML = '<p>Your cart is empty.</p>'; return; }
  el.innerHTML = cart.map(i=>`<div class="cart-row"><div>${i.name||'Item #'+i.id} x ${i.quantity}</div><div>$${((i.price||0)*i.quantity).toFixed(2)}</div></div>`).join('') +
    `<div style="margin-top:12px;font-weight:bold">Total: $${cart.reduce((s,i)=>(s+(i.price||0)*i.quantity),0).toFixed(2)}</div>`;
}

// Checkout form
function bindCheckout(){
  const form = document.getElementById('checkout-form');
  if(!form) return;
  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const data = new FormData(form);
    const customer = { name: data.get('name'), email: data.get('email') };
    const items = readCart();
    const payload = { customer, items };
    const res = await api.order(payload);
    document.getElementById('order-result').textContent = res.orderId ? ('Order placed: #' + res.orderId) : (res.error || 'Failed');
    if(res.orderId){ localStorage.removeItem(cartKey()); updateCartCount(); renderCart(); }
  });
}

// Bootstrapping based on page
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  renderIndex();
  renderProduct();
  renderCart();
  bindCheckout();
});
