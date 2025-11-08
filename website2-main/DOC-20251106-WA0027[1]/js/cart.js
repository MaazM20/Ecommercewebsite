// Cart utilities using localStorage - Minimal JavaScript
const CART_KEY = 'shop_ease_cart';

function getCart(){
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch(e){
    return [];
  }
}

function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

// Add to cart from button data attributes
function addToCart(button){
  const id = Number(button.dataset.productId);
  const name = button.dataset.productName;
  const price = parseFloat(button.dataset.productPrice);
  const image = button.dataset.productImage;
  
  if(!id || !name || !price) return;
  
  const cart = getCart();
  const existing = cart.find(i=>i.id===id);
  
  if(existing){
    existing.qty += 1;
  } else {
    cart.push({id, name, price, qty:1, image});
  }
  
  saveCart(cart);
  alert(name + ' added to cart');
}

function updateCartCount(){
  const countEl = document.getElementById('cartCount');
  if(!countEl) return;
  const total = getCart().reduce((s,i)=>s+i.qty,0);
  countEl.textContent = total;
}

// Cart page rendering
function renderCartPage(){
  const container = document.getElementById('cartItems');
  const summary = document.getElementById('cartSummary');
  if(!container || !summary) return;
  
  const cart = getCart();
  if(cart.length===0){
    container.innerHTML = '<p>Your cart is empty. Add items from the home page.</p>';
    summary.innerHTML = '';
    updateCartCount();
    return;
  }
  
  container.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="${item.name}" />
      <div class="info">
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)}</p>
        <div class="qty">
          <button class="btn" onclick="changeQty(${item.id}, -1)">-</button>
          <span id="qty-${item.id}">${item.qty}</span>
          <button class="btn" onclick="changeQty(${item.id}, 1)">+</button>
          <button class="btn" onclick="removeItem(${item.id})">Remove</button>
        </div>
      </div>
    </div>
  `).join('');
  
  const subtotal = cart.reduce((s,i)=>s + i.price*i.qty, 0);
  summary.innerHTML = `
    <div>
      <p>Subtotal (${cart.reduce((s,i)=>s+i.qty,0)} items): <strong>$${subtotal.toFixed(2)}</strong></p>
      <button class="btn btn-primary" onclick="checkout()">Proceed to Checkout</button>
    </div>
  `;
  updateCartCount();
}

function changeQty(id, delta){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty < 1) item.qty = 1;
  saveCart(cart);
  const qtyEl = document.getElementById('qty-' + id);
  if(qtyEl) qtyEl.textContent = item.qty;
  renderCartPage();
}

function removeItem(id){
  let cart = getCart();
  cart = cart.filter(i=>i.id!==id);
  saveCart(cart);
  renderCartPage();
}

function checkout(){
  const cart = getCart();
  if(cart.length===0){ alert('Cart is empty'); return; }
  const checkoutSection = document.getElementById('checkoutSection');
  if(checkoutSection) {
    checkoutSection.style.display = 'block';
    checkoutSection.scrollIntoView({ behavior: 'smooth' });
    updateOrderSummary();
    setupPaymentMethodToggle();
    setupDeliveryMethodChange();
    const cardPayment = document.getElementById('paymentCard');
    const cardDetails = document.getElementById('cardDetails');
    if(cardPayment && cardPayment.checked && cardDetails) {
      cardDetails.style.display = 'block';
    } else if(cardDetails) {
      cardDetails.style.display = 'none';
    }
  }
}

function goBackToCart(){
  const checkoutSection = document.getElementById('checkoutSection');
  if(checkoutSection) {
    checkoutSection.style.display = 'none';
  }
}

function setupPaymentMethodToggle(){
  const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
  const cardDetails = document.getElementById('cardDetails');
  
  paymentMethods.forEach(method => {
    method.addEventListener('change', () => {
      if(method.value === 'card' && cardDetails) {
        cardDetails.style.display = 'block';
      } else if(cardDetails) {
        cardDetails.style.display = 'none';
      }
    });
  });
  
  const cardNumber = document.getElementById('cardNumber');
  if(cardNumber) {
    cardNumber.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\s/g, '');
      if(value.length > 16) value = value.substring(0, 16);
      value = value.match(/.{1,4}/g)?.join(' ') || value;
      e.target.value = value;
    });
  }
  
  const cardExpiry = document.getElementById('cardExpiry');
  if(cardExpiry) {
    cardExpiry.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if(value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
      }
      e.target.value = value;
    });
  }
  
  const cardCVV = document.getElementById('cardCVV');
  if(cardCVV) {
    cardCVV.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
    });
  }
}

function setupDeliveryMethodChange(){
  const deliveryMethod = document.getElementById('deliveryMethod');
  if(deliveryMethod) {
    deliveryMethod.addEventListener('change', updateOrderSummary);
  }
}

function updateOrderSummary(){
  const cart = getCart();
  if(cart.length === 0) return;
  
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryMethod = document.getElementById('deliveryMethod');
  let deliveryCost = 0;
  
  if(deliveryMethod && deliveryMethod.value) {
    switch(deliveryMethod.value) {
      case 'express':
        deliveryCost = 9.99;
        break;
      case 'overnight':
        deliveryCost = 19.99;
        break;
      default:
        deliveryCost = 0;
    }
  }
  
  const total = subtotal + deliveryCost;
  const orderSummary = document.getElementById('orderSummary');
  
  if(orderSummary) {
    orderSummary.innerHTML = `
      <div class="summary-row">
        <span>Subtotal:</span>
        <span>$${subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Delivery:</span>
        <span>$${deliveryCost.toFixed(2)}</span>
      </div>
      <div class="summary-row summary-total">
        <span>Total:</span>
        <span>$${total.toFixed(2)}</span>
      </div>
    `;
  }
}

function placeOrder(){
  const cart = getCart();
  if(cart.length === 0) {
    alert('Cart is empty');
    return;
  }
  
  const deliveryName = document.getElementById('deliveryName');
  const deliveryAddress = document.getElementById('deliveryAddress');
  const deliveryCity = document.getElementById('deliveryCity');
  const deliveryZip = document.getElementById('deliveryZip');
  const deliveryPhone = document.getElementById('deliveryPhone');
  const deliveryMethod = document.getElementById('deliveryMethod');
  
  if(!deliveryName || !deliveryName.value.trim()) {
    alert('Please enter your full name');
    return;
  }
  if(!deliveryAddress || !deliveryAddress.value.trim()) {
    alert('Please enter your address');
    return;
  }
  if(!deliveryCity || !deliveryCity.value.trim()) {
    alert('Please enter your city');
    return;
  }
  if(!deliveryZip || !deliveryZip.value.trim()) {
    alert('Please enter your ZIP code');
    return;
  }
  if(!deliveryPhone || !deliveryPhone.value.trim()) {
    alert('Please enter your phone number');
    return;
  }
  if(!deliveryMethod || !deliveryMethod.value) {
    alert('Please select a delivery method');
    return;
  }
  
  const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
  if(!selectedPayment) {
    alert('Please select a payment method');
    return;
  }
  
  if(selectedPayment.value === 'card') {
    const cardNumber = document.getElementById('cardNumber');
    const cardExpiry = document.getElementById('cardExpiry');
    const cardCVV = document.getElementById('cardCVV');
    const cardName = document.getElementById('cardName');
    
    if(!cardNumber || !cardNumber.value.trim() || cardNumber.value.replace(/\s/g, '').length < 13) {
      alert('Please enter a valid card number');
      return;
    }
    if(!cardExpiry || !cardExpiry.value.trim() || !/^\d{2}\/\d{2}$/.test(cardExpiry.value)) {
      alert('Please enter a valid expiry date (MM/YY)');
      return;
    }
    if(!cardCVV || !cardCVV.value.trim() || cardCVV.value.length < 3) {
      alert('Please enter a valid CVV');
      return;
    }
    if(!cardName || !cardName.value.trim()) {
      alert('Please enter the name on card');
      return;
    }
  }
  
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  let deliveryCost = 0;
  if(deliveryMethod.value === 'express') deliveryCost = 9.99;
  else if(deliveryMethod.value === 'overnight') deliveryCost = 19.99;
  const total = subtotal + deliveryCost;
  
  const orderDetails = {
    items: cart,
    delivery: {
      name: deliveryName.value,
      address: deliveryAddress.value,
      city: deliveryCity.value,
      zip: deliveryZip.value,
      phone: deliveryPhone.value,
      method: deliveryMethod.options[deliveryMethod.selectedIndex].text
    },
    payment: {
      method: selectedPayment.value,
      methodName: selectedPayment.nextElementSibling.textContent
    },
    totals: {
      subtotal: subtotal,
      delivery: deliveryCost,
      total: total
    }
  };
  
  localStorage.setItem('shop_ease_last_order', JSON.stringify(orderDetails));
  alert(`Order placed successfully!\n\nTotal: $${total.toFixed(2)}\n\nThank you for your purchase!`);
  localStorage.removeItem(CART_KEY);
  document.getElementById('checkoutSection').style.display = 'none';
  document.querySelectorAll('input[type="text"], input[type="tel"], select').forEach(input => {
    if(input.type !== 'radio') input.value = '';
  });
  renderCartPage();
}

// Initialize - Minimal JavaScript
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  
  // Add to cart buttons - use data attributes
  document.querySelectorAll('.product-card .btn-primary').forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      addToCart(e.currentTarget);
    });
  });
  
  // Simple search using CSS and minimal JS
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  
  if(searchInput && searchBtn) {
    const filterProducts = () => {
      const query = searchInput.value.trim().toLowerCase();
      const products = document.querySelectorAll('.product-card');
      
      products.forEach(product => {
        const name = product.dataset.productName?.toLowerCase() || '';
        const desc = product.dataset.productDesc?.toLowerCase() || '';
        
        if(!query || name.includes(query) || desc.includes(query)) {
          product.style.display = '';
        } else {
          product.style.display = 'none';
        }
      });
    };
    
    searchBtn.addEventListener('click', filterProducts);
    searchInput.addEventListener('keypress', (e) => {
      if(e.key === 'Enter') filterProducts();
    });
  }
});
