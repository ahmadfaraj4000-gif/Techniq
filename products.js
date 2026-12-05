const SQUARE_CHECKOUT_FUNCTION_URL =
  "https://wxfizlkphvgsmikhsosx.supabase.co/functions/v1/create-square-checkout";

const CART_KEY = "techniqCart";
const FREE_SHIPPING_THRESHOLD = 49.99;
const ESTIMATED_SHIPPING = 11.99;
const CT_TAX_RATE = 0.0635;

const PRODUCTS = [
  {
    id: "barrier-balancing-moisturizer",
    name: "Barrier Balancing Moisturizer",
    description: "This light daily moisturizer pairs water-binding humectants with fatty acids to help skin hold on to moisture. Cactus-derived antioxidants round out the formula. It’s a good fit when your skin needs comfort through the day but a rich cream feels heavy.",
    bestFor: "Normal or combination skin that feels easily stressed or looks flushed.",
    directions: "Smooth over your face, neck and chest after cleanser and toner.",
    image: "images/shop/barrier-balancing-moisturizer-bottle.webp",
    framing: [82.376, 9.348, 7.419, 26.987],
    hasTexture: true,
    skinType: ["Dry", "Sensitive"],
    concerns: ["Dehydration"],
    productType: ["Moisturizer"],
    variants: [{ name: "1.8 oz", price: 36.00 }]
  },
  {
    id: "blemish-spot-treatment",
    name: "Blemish Spot Treatment",
    description: "This lightweight gel lets you target a blemish precisely. Glycolic and salicylic acids exfoliate surface buildup to help pores look clearer and uneven patches feel smoother. Botanical extracts and antioxidants help keep the surrounding skin comfortable.",
    bestFor: "Oily or combination skin with individual areas of congestion.",
    directions: "Start once daily with a thin layer on the affected area after cleansing. If needed and tolerated, gradually increase to two or three applications a day. If dryness or peeling develops, cut back to once a day or every other day.",
    image: "images/shop/blemish-spot-treatment-bottle.webp",
    framing: [80.128, 10.197, 7.236, 15.165],
    hasTexture: true,
    skinType: ["Acne-Prone", "Oily"],
    concerns: ["Acne"],
    productType: ["Other"],
    variants: [{ name: "Regular", price: 28.00 }]
  },
  {
    id: "charcoal-clay-cleanser",
    name: "Charcoal Clay Cleanser",
    description: "Kaolin clay and coconut-derived charcoal pick up excess oil and daily residue as you wash. The cleanser has a creamy texture, with glycerin and moringa seed extract to help skin feel comfortable after rinsing.",
    bestFor: "Normal to oily skin, particularly combination skin with surface shine or congestion.",
    directions: "Use gentle circular strokes on damp skin, then wash off with warm water.",
    image: "images/shop/charcoal-clay-cleanser-bottle.webp",
    framing: [89.462, 5.152, 5.633, 16.238],
    hasTexture: true,
    skinType: ["Acne-Prone", "Oily"],
    concerns: ["Acne"],
    productType: ["Cleanser"],
    variants: [
      { name: "2 oz", price: 14.00 },
      { name: "6.4 oz", price: 36.00 }
    ]
  },
  {
    id: "clarifying-toner-pads",
    name: "Clarifying Toner Pads",
    description: "Each pre-soaked pad combines glycolic and salicylic acids to exfoliate buildup in a single toning step. Tea tree oil rounds out the formula. The pads are designed for areas where excess oil and rough texture tend to collect.",
    bestFor: "Oily skin with visible pore buildup or uneven texture.",
    directions: "After cleansing, sweep one pad over the skin, keeping clear of the eyes. Use two or three times a week or as directed, and wear sunscreen in the morning.",
    image: "images/shop/clarifying-toner-pads-bottle.webp",
    framing: [85.227, 7.442, 18.079, 37.825],
    hasTexture: true,
    skinType: ["Acne-Prone", "Oily"],
    concerns: ["Acne"],
    productType: ["Toner"],
    variants: [{ name: "2 oz", price: 28.00 }]
  },
  {
    id: "cucumber-hydrating-toner",
    name: "Cucumber Hydrating Toner",
    description: "This light mist adds moisture between cleansing and your first serum. Humectants draw water to the skin, while plant lipids and botanical extracts condition the surface. It also suits skin that needs a little extra comfort after exfoliation.",
    bestFor: "All skin types, especially skin that feels dry or tight after cleansing.",
    directions: "Mist onto clean skin or sweep on with a cotton pad. Use on the face, neck and chest before serum or moisturizer.",
    image: "images/shop/cucumber-hydrating-toner-bottle.webp",
    framing: [72.348, 14.297, 12.138, 14.093],
    hasTexture: false,
    skinType: ["Dry", "Sensitive"],
    concerns: ["Dehydration"],
    productType: ["Toner"],
    variants: [
      { name: "2 oz", price: 18.00 },
      { name: "3.3 oz", price: 28.00 }
    ]
  },
  {
    id: "glycolic-and-retinol-pads",
    name: "Glycolic and Retinol Pads",
    description: "These treatment pads pair glycolic acid and retinol to refine the feel of uneven skin. Alpha-arbutin and kojic acid complement the exfoliants by targeting the appearance of uneven tone. Each pad comes pre-soaked for an easy post-cleanse treatment.",
    bestFor: "All skin types looking to address dullness, uneven tone or rough texture.",
    directions: "Sweep over freshly cleansed skin, keeping away from the eyes. Begin two or three times a week. Increase gradually to daily use only as tolerated, and use sunscreen in the morning.",
    image: "images/shop/glycolic-and-retinol-pads-bottle.webp",
    framing: [73.182, 12.885, 22.778, 37.825],
    hasTexture: true,
    skinType: ["Mature"],
    concerns: ["Aging Skin", "Texture"],
    productType: ["Exfoliant", "Toner"],
    variants: [{ name: "2 oz", price: 36.00 }]
  },
  {
    id: "green-tea-citrus-cleanser",
    name: "Green Tea Citrus Cleanser",
    description: "This cleanser works into a foam that lifts everyday residue and rinses away cleanly. Green tea extract provides antioxidants, while botanical ingredients and fruit oils help keep the skin feeling comfortable after washing.",
    bestFor: "Normal and combination skin that prefers a daily foaming wash.",
    directions: "Work gently over damp skin using circular strokes, steering clear of the eyes. Wash away with warm water.",
    image: "images/shop/green-tea-citrus-cleanser-bottle.webp",
    framing: [75.866, 11.771, 10.468, 16.122],
    hasTexture: true,
    skinType: ["All"],
    concerns: ["Dullness"],
    productType: ["Cleanser"],
    variants: [
      { name: "2 oz", price: 14.00 },
      { name: "6.4 oz", price: 36.00 }
    ]
  },
  {
    id: "honey-brightening-cleanser",
    name: "Honey Brightening Cleanser",
    description: "Mandelic and lactic acids make this lightly foaming wash an exfoliating step as well as a cleanser. They loosen surface buildup that can leave skin looking dull. Honey-derived ingredients and botanical extracts help the skin retain a comfortable feel as you cleanse.",
    bestFor: "Normal, oily or combination skin with dullness, congestion or uneven texture.",
    directions: "Lather on damp skin, avoiding the eyes, then wash off with warm water. Use two to four times weekly or as directed, and apply sunscreen in the morning.",
    image: "images/shop/honey-brightening-cleanser-2oz-bottle.webp",
    packLight: 1.09,
    framing: [90.435, 4.665, 2.694, 17.816],
    hasTexture: true,
    skinType: ["All"],
    concerns: ["Dullness", "Hyperpigmentation"],
    productType: ["Cleanser"],
    variants: [
      { name: "2 oz", price: 16.00 },
      { name: "6.4 oz", price: 42.00 }
    ]
  },
  {
    id: "hydrating-moisturizer",
    name: "Hydrating Moisturizer",
    description: "Shea and cocoa butters give this daily cream its rich texture. Honey-derived ingredients and conditioning oils help replenish moisture and soften areas that feel dry. It suits mature-looking skin or anyone who prefers a more substantial moisturizing step.",
    bestFor: "Normal to dry skin, especially when it feels rough or needs a richer cream.",
    directions: "After your cleanser and toner, smooth the cream over your face, neck and chest.",
    image: "images/shop/hydrating-moisturizer-bottle.webp",
    framing: [89.302, 5.058, 1.465, 27.18],
    hasTexture: true,
    skinType: ["Dry"],
    concerns: ["Dehydration"],
    productType: ["Moisturizer"],
    variants: [{ name: "1.7 oz", price: 36.00 }]
  },
  {
    id: "mandelic-brightening-serum",
    name: "Mandelic Brightening Serum",
    description: "This serum uses 5% mandelic acid to exfoliate the surface and help rough areas feel smoother. Niacinamide and other tone-supporting ingredients complement the acid, while the formula’s soothing ingredients help keep skin comfortable during use.",
    bestFor: "All skin types, particularly skin with dullness, uneven tone or congestion.",
    directions: "Shake first. After cleanser and toner, spread over your face, neck and chest two or three times weekly or as directed. Wear sunscreen in the morning.",
    image: "images/shop/mandelic-brightening-serum-bottle.webp",
    framing: [96.185, 3.41, -0.782, 19.801],
    hasTexture: true,
    skinType: ["All"],
    concerns: ["Dullness", "Hyperpigmentation"],
    productType: ["Serum"],
    variants: [{ name: "1 oz", price: 48.00 }]
  },
  {
    id: "mint-refining-toner",
    name: "Mint Refining Toner",
    description: "This cooling toner uses botanical astringents to lift residue left after cleansing and reduce the appearance of surface oil. It helps pores look more refined and leaves a fresh finish before the next step in your routine.",
    bestFor: "Normal to oily skin, especially areas prone to excess shine.",
    directions: "Shake the bottle. Mist onto freshly cleansed skin or apply with a cotton round over the face, neck and chest. Follow with your serum and moisturizer.",
    image: "images/shop/mint-refining-toner-bottle.webp",
    framing: [79.617, 9.207, 9.884, 14.011],
    hasTexture: false,
    skinType: ["Oily"],
    concerns: ["Acne"],
    productType: ["Toner"],
    variants: [
      { name: "2 oz", price: 18.00 },
      { name: "6.4 oz", price: 28.00 }
    ]
  },
  {
    id: "pomegranate-antioxidant-cleanser",
    name: "Pomegranate Antioxidant Cleanser",
    description: "This creamy daily wash uses plant oils to help replace moisture as it removes impurities. Pomegranate and grape seed extracts provide antioxidant support. The soft finish makes it a good choice when cleansing tends to leave your skin feeling tight.",
    bestFor: "Normal to dry skin, including skin that feels dehydrated or sensitive.",
    directions: "Massage gently over damp skin in small circles, then rinse with warm water.",
    image: "images/shop/pomegranate-antioxidant-cleanser-bottle.webp",
    framing: [69.623, 15.143, 14.187, 15.951],
    hasTexture: true,
    skinType: ["All"],
    concerns: ["Dullness", "Hyperpigmentation"],
    productType: ["Cleanser"],
    variants: [
      { name: "2 oz", price: 14.00 },
      { name: "6.4 oz", price: 36.00 }
    ]
  },
  {
    id: "retinol-2-scrub",
    name: "Retinol 2% Scrub",
    description: "Fine jojoba beads provide physical exfoliation, while 2% retinol helps refine uneven texture. Conditioning esters give the scrub a softer finish. It can be rinsed after a short massage or left on briefly as a mask.",
    bestFor: "All skin types looking to smooth rough texture and brighten dull-looking skin.",
    directions: "After cleansing, spread evenly over your face, neck and chest, avoiding the eyes. Add a little water and massage lightly for one to two minutes. For a mask, leave on for up to ten minutes. Rinse with warm water. Use two or three times weekly or as directed, and wear sunscreen in the morning.",
    image: "images/shop/retinol-2-scrub-bottle.webp",
    framing: [107.819, -3.909, -4.076, 27.207],
    hasTexture: true,
    skinType: ["Mature"],
    concerns: ["Aging Skin", "Texture"],
    productType: ["Exfoliant"],
    variants: [{ name: "2 oz", price: 49.00 }]
  },
  {
    id: "revitalizing-cucumber-treatment",
    name: "Revitalizing Cucumber Treatment",
    description: "Papain, an enzyme, helps loosen surface buildup in this lightweight rinse-off gel. Cucumber extract and hydrating ingredients help skin feel cool and comfortable. It’s a gentle option for smoothing texture when you prefer an exfoliant without beads.",
    bestFor: "All skin types, especially those looking for mild exfoliation without scrubbing.",
    directions: "Spread a thin layer over freshly cleansed, dry skin. Leave for up to five minutes, rinse with warm water and wear sunscreen in the morning.",
    image: "images/shop/revitalizing-cucumber-treatment-bottle.webp",
    framing: [95.632, 2.308, 1.929, 26.037],
    hasTexture: true,
    skinType: ["Sensitive"],
    concerns: ["Dehydration"],
    productType: ["Mask"],
    variants: [{ name: "2 oz", price: 52.00 }]
  },
  {
    id: "vita-c-green-tea-serum",
    name: "Vita C Green Tea Serum",
    description: "Skin Script’s Triple C Serum combines three stabilized forms of vitamin C with green tea extract and CoQ10. The lightweight formula targets dullness and uneven-looking tone, while peptides support a smoother, more resilient appearance.",
    bestFor: "All skin types looking for antioxidant care, a brighter appearance or smoother texture.",
    directions: "Apply over your face, neck and chest after cleanser and toner. Finish with moisturizer.",
    image: "images/shop/vita-c-green-tea-serum-bottle.webp",
    framing: [94.545, 3.651, -1.727, 19.777],
    hasTexture: true,
    skinType: ["All"],
    concerns: ["Dullness", "Hyperpigmentation"],
    productType: ["Serum"],
    variants: [{ name: "1 oz", price: 39.99 }]
  }
];

window.PRODUCTS = PRODUCTS;

function money(n) {
  return `$${Number(n).toFixed(2).replace(/\.00$/, "")}`;
}

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function cartTotal(cart = getCart()) {
  return cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
}

function productSubtotal(cart = getCart()) {
  return cart.reduce((sum, item) => {
    return sum + Number(item.price) * Number(item.quantity);
  }, 0);
}

function estimatedShipping(cart = getCart()) {
  const subtotal = productSubtotal(cart);
  if (!cart.length) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : ESTIMATED_SHIPPING;
}

function estimatedGrandTotal(cart = getCart()) {
  return cartTotal(cart) + estimatedShipping(cart);
}

function estimatedTax(cart = getCart()) {
  const taxableAmount = cartTotal(cart) + estimatedShipping(cart);
  return taxableAmount * CT_TAX_RATE;
}

function estimatedFinalTotal(cart = getCart()) {
  return cartTotal(cart) + estimatedShipping(cart) + estimatedTax(cart);
}

function freeShippingMessage(cart = getCart()) {
  const subtotal = productSubtotal(cart);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  if (!cart.length) {
    return "Free shipping on product orders over $49.99.";
  }

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return "You unlocked free shipping.";
  }

  return `You are ${money(remaining)} away from free shipping.`;
}

function cartCount(cart = getCart()) {
  return cart.reduce((sum, item) => sum + Number(item.quantity), 0);
}

const addedFeedbackTimers = new WeakMap();

function addToCart(product, variant, button) {
  const cart = getCart();
  const cartId = `${product.id}__${variant.name}`;

  const existing = cart.find((item) => item.cartId === cartId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      cartId,
      id: product.id,
      name: product.name,
      variant: variant.name,
      price: Number(variant.price),
      image: product.image || "",
      quantity: 1
    });
  }

  saveCart(cart);
  const status = document.getElementById("techniqCartStatus");
  if (status) status.textContent = `${product.name} added. Cart now contains ${cartCount(cart)} items.`;
  if (button) {
    clearTimeout(addedFeedbackTimers.get(button));
    button.classList.add("routine-added");
    button.textContent = "Added";
    addedFeedbackTimers.set(button, setTimeout(() => {
      button.classList.remove("routine-added");
      button.textContent = "Add to Routine";
      addedFeedbackTimers.delete(button);
    }, 1800));
  }
}

function changeCartQuantity(cartId, change) {
  const cart = getCart();
  const item = cart.find((i) => i.cartId === cartId);
  if (!item) return;

  item.quantity += change;

  const cleaned = cart.filter((i) => i.quantity > 0);
  saveCart(cleaned);
}

function removeFromCart(cartId) {
  saveCart(getCart().filter((i) => i.cartId !== cartId));
}

async function checkoutCart() {
  const cart = getCart();

  if (!cart.length) {
    TechniqUI.alert("Your cart is empty.");
    return;
  }

  const btn = document.getElementById("techniqCheckoutBtn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Starting checkout...";
  }

  try {
    const response = await fetch(SQUARE_CHECKOUT_FUNCTION_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ cart, coupon: document.querySelector("#cart-coupon").value.trim(), email: document.querySelector("#cart-coupon-email").value.trim() })
    });

    const data = await response.json();

    if (!response.ok || !data.checkoutUrl) {
      console.error("Square checkout error:", data);
      TechniqUI.alert(data.error || "Checkout could not be started. Your cart is saved.");
      return;
    }

    window.location.href = data.checkoutUrl;
  } catch (error) {
    console.error(error);
    TechniqUI.alert("Checkout could not be started. Please try again.");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Checkout";
    }
  }
}

function injectCartStyles() {
  if (document.getElementById("techniqCartStyles")) return;

  const style = document.createElement("style");
  style.id = "techniqCartStyles";
  style.textContent = `
    .techniq-cart-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .techniq-cart-count{
      display:inline-grid;
      place-items:center;
      min-width:24px;
      height:24px;
      padding:0 5px;
      box-sizing:border-box;
      border-radius:999px;
      background:#fff8f4;
      font-size:13px;
      font-weight:600;
      line-height:1;
      font-variant-numeric:tabular-nums;
    }
      .techniq-cart-panel{
      position:fixed;
      top:0;
      right:0;
      bottom:0;
      height:100dvh;
      width:390px;
      max-width:94vw;
      background:rgba(255,255,255,.96);
      backdrop-filter:blur(14px);
      z-index:2200;
      transform:translateX(110%);
      transition:transform .24s ease;
      box-shadow:-20px 0 60px rgba(0,0,0,.16);
      display:flex;
      flex-direction:column;
      border-left:1px solid rgba(0,0,0,.08);
    }
    .techniq-cart-panel.open{transform:translateX(0);}
    .techniq-cart-head{
      padding:20px;
      display:flex;
      align-items:center;
      justify-content:space-between;
      border-bottom:1px solid rgba(0,0,0,.08);
    }
    .techniq-cart-head h3{
      margin:0;
      font-family:"Playfair Display",serif;
      font-size:24px;
      font-weight:500;
    }
    .techniq-cart-items{
      padding:16px;
      overflow:auto;
      flex:1;
      display:flex;
      flex-direction:column;
      gap:12px;
    }
    .techniq-cart-empty{
      color:#777;
      font-size:14px;
      line-height:1.6;
      padding:12px;
    }
    .techniq-cart-item{
      display:grid;
      grid-template-columns:58px 1fr;
      gap:12px;
      padding:12px;
      border:1px solid rgba(0,0,0,.08);
      border-radius:18px;
      background:rgba(255,255,255,.72);
    }
    .techniq-cart-item img{
      width:58px;
      height:58px;
      object-fit:contain;
      border-radius:14px;
      background:#fff;
    }
    .techniq-cart-item h4{
      margin:0 0 4px;
      font-size:14px;
      line-height:1.25;
    }
    .techniq-cart-item p{
      margin:0 0 8px;
      font-size:12.5px;
      color:#666;
    }
    .techniq-cart-controls{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
    }
    .techniq-qty{
      display:flex;
      align-items:center;
      gap:8px;
    }
    .techniq-qty button,
    .techniq-remove{
      border:1px solid rgba(0,0,0,.1);
      background:#fff;
      border-radius:999px;
      cursor:pointer;
      font-size:13px;
    }
    .techniq-qty button{
      width:28px;
      height:28px;
    }
    .techniq-remove{
      padding:6px 10px;
      color:#8a4b3b;
    }
    .techniq-cart-foot{
      padding:18px 20px 20px;
      border-top:1px solid rgba(0,0,0,.08);
      background:#fff;
    }
    .techniq-total{
      display:flex;
      justify-content:space-between;
      margin-bottom:14px;
      font-weight:600;
    }
    .cart-coupon {
      margin:4px 0 16px;
      border-block-end:1px solid #dfd5cf;
    }
    .cart-coupon summary {
      font:600 14px/1.4 Inter,Arial,sans-serif;
      color:#654a39;cursor:pointer;
    }
    .cart-coupon-fields {display:grid;gap:12px;padding:2px 0 16px}
    .cart-coupon-fields label {display:grid;gap:5px;font:500 13px/1.4 Inter,Arial,sans-serif;color:#52473f}
    .cart-coupon-fields input {
      box-sizing:border-box;width:100%;min-height:44px;padding:8px 12px;
      border:1px solid #d8cac2;border-radius:10px;background:white;color:#3f3732;font-size:16px;
    }
    .techniq-cart-foot {max-height:70dvh;overflow-y:auto;box-sizing:border-box}
    .techniq-checkout{
      display:flex;
      align-items:center;
      justify-content:center;
      box-sizing:border-box;
      width:100%;
      min-height:44px;
      border:none;
      background:var(--studio-button-fill,#EBBBA8);
      color:var(--studio-brown,#6b4f3a);
      border-radius:999px;
      padding:10px 18px;
      cursor:pointer;
      font:600 14px/1.4 Inter,Arial,sans-serif;
    }
    .techniq-continue{
      width:100%;
      border:none;
      background:transparent;
      color:#777;
      margin-top:10px;
      cursor:pointer;
      font-size:13px;
    }
    .techniq-checkout-trust{
      margin:10px 0 0;
      color:#666;
      font-size:11.5px;
      line-height:1.45;
      text-align:center;
    }
    .techniq-shipping-note{
  font-size:13px;
      color:#9f7e6b;
      background:rgba(235,187,168,.22);
      border:1px solid rgba(159,126,107,.16);
      border-radius:14px;
      padding:10px 12px;
      margin-bottom:12px;
      text-align:center;
      line-height:1.4;
    }
    @media (max-width: 640px){
  .techniq-cart-panel{
    width:100vw;
    max-width:100vw;
    height:100dvh;
    padding-bottom:env(safe-area-inset-bottom);
  }

  .techniq-cart-items{
    flex:1;
    min-height:0;
    overflow-y:auto;
    padding-bottom:16px;
  }

  .techniq-cart-foot{
    position:sticky;
    bottom:0;
    padding-bottom:calc(20px + env(safe-area-inset-bottom));
  }
}
  `;
  document.head.appendChild(style);
}

function injectCartUI() {
  if (document.getElementById("techniqCartPanel")) return;

  injectCartStyles();

  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <span class="techniq-cart-status" id="techniqCartStatus" role="status"></span>
    <aside class="techniq-cart-panel" id="techniqCartPanel" inert aria-hidden="true">
      <div class="techniq-cart-head">
        <h3>Your Routine</h3>
        <button class="studio-x" id="techniqCartClose" type="button" aria-label="Close cart"></button>
      </div>
      <div class="techniq-cart-items" id="techniqCartItems"></div>
      <div class="techniq-cart-foot">

      <div class="techniq-shipping-note" id="techniqShippingNote">
      Free shipping on product orders over $49.99.
      </div>
        <div class="techniq-total">
          <span>Products</span>
          <span id="techniqCartTotal">$0</span>
        </div>

        <div class="techniq-total">
          <span>Shipping</span>
          <span id="techniqShippingTotal">$0</span>
        </div>

        <div class="techniq-total">
          <span>CT Tax</span>
          <span id="techniqTaxTotal">$0</span>
        </div>

        <div class="techniq-total">
          <strong>Total</strong>
          <strong id="techniqGrandTotal">$0</strong>
        </div>
        <details class="cart-coupon"><summary>Have a coupon?</summary><div class="cart-coupon-fields"><label>Coupon code<input id="cart-coupon" maxlength="64"></label><label>Email for a birthday coupon<input id="cart-coupon-email" type="email" autocomplete="email"></label></div></details>
        <button class="techniq-checkout" id="techniqCheckoutBtn" type="button">Checkout</button>
        <p class="techniq-checkout-trust">Secure payment processing through Square · Order totals shown before payment</p>
        <button class="techniq-continue" id="techniqContinueBtn" type="button">Continue shopping</button>
      </div>
    </aside>
    `
  );

  document.getElementById("shopCartButton").addEventListener("click", openCartDrawer);
  document.getElementById("techniqCartClose").addEventListener("click", closeCartDrawer);
  document.getElementById("techniqContinueBtn").addEventListener("click", closeCartDrawer);
  document.getElementById("techniqCheckoutBtn").addEventListener("click", checkoutCart);

  updateCartUI();
}

function openCartDrawer() {
  injectCartUI();
  const panel = document.getElementById("techniqCartPanel");
  if (panel) {
    panel.inert = false;
    document.getElementById("shopCartButton").setAttribute("aria-expanded","true");
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    document.getElementById("techniqCartClose").focus({preventScroll:true});
  }
}

function closeCartDrawer() {
  const panel = document.getElementById("techniqCartPanel");
  if (panel) {
    document.getElementById("shopCartButton").setAttribute("aria-expanded","false");
    panel.inert = true;
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    document.getElementById("shopCartButton").focus({preventScroll:true});
  }
}

function updateCartUI() {
  const cart = getCart();
  const countEl = document.getElementById("techniqCartCount");
  const totalEl = document.getElementById("techniqCartTotal");
  const itemsEl = document.getElementById("techniqCartItems");
  const shippingNoteEl = document.getElementById("techniqShippingNote");
  const shippingEl = document.getElementById("techniqShippingTotal");
  const taxEl = document.getElementById("techniqTaxTotal");
  const grandEl = document.getElementById("techniqGrandTotal");

  if (totalEl) totalEl.textContent = money(cartTotal(cart));
  if (shippingNoteEl) shippingNoteEl.textContent = freeShippingMessage(cart);
  if (shippingEl) shippingEl.textContent = money(estimatedShipping(cart));
  if (taxEl) taxEl.textContent = money(estimatedTax(cart));
  if (grandEl) grandEl.textContent = money(estimatedFinalTotal(cart));
  if (countEl) {
    const quantity = cartCount(cart);
    countEl.textContent = String(quantity);
    countEl.closest("button").setAttribute("aria-label", `Open cart, ${quantity} ${quantity === 1 ? "item" : "items"}`);
  }

  if (!itemsEl) return;

  if (!cart.length) {
    itemsEl.innerHTML = `<div class="techniq-cart-empty">Your routine is empty. Add products before checkout.</div>`;
    return;
  }

  itemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="techniq-cart-item">
        <img src="${item.image || ""}" alt="${getAltText(item.id) || item.name}">
        <div>
          <h4>${item.name}</h4>
          <p>${item.variant} · ${money(item.price)}</p>
          <div class="techniq-cart-controls">
            <div class="techniq-qty">
              <button type="button" onclick="changeCartQuantity('${item.cartId}', -1)">−</button>
              <span>${item.quantity}</span>
              <button type="button" onclick="changeCartQuantity('${item.cartId}', 1)">+</button>
            </div>
            <button class="techniq-remove" type="button" onclick="removeFromCart('${item.cartId}')">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

window.addToCart = addToCart;
window.changeCartQuantity = changeCartQuantity;
window.removeFromCart = removeFromCart;
window.checkoutCart = checkoutCart;

const FILTERS = {
  skinType: ["Dry", "Oily", "Sensitive", "Acne-Prone", "Mature", "All"],
  concerns: ["Acne", "Hyperpigmentation", "Dehydration", "Texture", "Aging Skin", "Dullness", "General"],
  productType: ["Cleanser", "Toner", "Serum", "Moisturizer", "Mask", "Exfoliant", "Other"]
};

const state = {
  selected: {
    skinType: new Set(),
    concerns: new Set(),
    productType: new Set()
  }
};

const ALT_TEXT = {
  "barrier-balancing-moisturizer": "Barrier Balancing Moisturizer for professional skincare clients in Manchester and Vernon CT",
  "blemish-spot-treatment": "Blemish Spot Treatment for acne skincare routines in Vernon and Manchester CT",
  "charcoal-clay-cleanser": "Charcoal Clay Cleanser for oily skincare routines in Manchester and Vernon CT",
  "clarifying-toner-pads": "Clarifying Toner Pads for acne-prone skin care in Vernon and Manchester CT",
  "cucumber-hydrating-toner": "Cucumber Hydrating Toner for dry skin care in Manchester and Vernon CT",
  "glycolic-and-retinol-pads": "Glycolic and Retinol Pads for texture-focused skincare in Vernon and Manchester CT",
  "green-tea-citrus-cleanser": "Green Tea Citrus Cleanser for esthetician-selected skincare in Manchester and Vernon CT",
  "honey-brightening-cleanser": "Honey Brightening Cleanser for radiant skincare routines in Vernon and Manchester CT",
  "hydrating-moisturizer": "Hydrating Moisturizer for dry skin care clients in Manchester and Vernon CT",
  "mandelic-brightening-serum": "Mandelic Brightening Serum for uneven tone skincare in Vernon and Manchester CT",
  "mint-refining-toner": "Mint Refining Toner for oily skin care routines in Manchester and Vernon CT",
  "pomegranate-antioxidant-cleanser": "Pomegranate Antioxidant Cleanser for bright-looking skincare in Vernon and Manchester CT",
  "retinol-2-scrub": "Retinol 2 percent Scrub for smoothing skincare routines in Manchester and Vernon CT",
  "revitalizing-cucumber-treatment": "Revitalizing Cucumber Treatment for sensitive skincare in Vernon and Manchester CT",
  "vita-c-green-tea-serum": "Vita C Green Tea Serum for brightening skincare in Manchester and Vernon CT"
};

function getAltText(id) {
  return ALT_TEXT[id] || null;
}

window.getAltText = getAltText;

function minPrice(product) {
  const prices = product.variants.map((v) => v.price).filter((p) => typeof p === "number");
  return prices.length ? Math.min(...prices) : null;
}

function bestForLine(product) {
  const s = product.skinType.filter((x) => x !== "All");
  const c = product.concerns.filter((x) => x !== "General");
  const parts = [];
  if (s.length) parts.push(s.join(", "));
  if (c.length) parts.push(c.join(", "));
  return parts.length ? parts.join(" • ") : "All skin types";
}

function buildCheckboxGroup(container, key, options) {
  if (!container) return;

  container.innerHTML = "";

  options.forEach((opt) => {
    const label = document.createElement("label");
    label.className = "check";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = opt;
    input.addEventListener("change", () => {
      if (input.checked) state.selected[key].add(opt);
      else state.selected[key].delete(opt);
      renderProductsPage();
    });

    const span = document.createElement("span");
    span.textContent = opt;

    label.appendChild(input);
    label.appendChild(span);
    container.appendChild(label);
  });
}

function matchesFilters(product) {
  const { skinType, concerns, productType } = state.selected;

  const skinOk =
    skinType.size === 0 ||
    product.skinType.some((t) => skinType.has(t)) ||
    (skinType.has("All") && product.skinType.includes("All"));

  const concernOk =
    concerns.size === 0 || product.concerns.some((c) => concerns.has(c));

  const typeOk =
    productType.size === 0 || product.productType.some((t) => productType.has(t));

  return skinOk && concernOk && typeOk;
}

function setShopPhoto(stage, frame, image, product, linked) {
  stage.classList.add("shop-stage");
  const [size, left, top, foot] = product.framing;
  stage.style.setProperty("--cutout", `url("${new URL(product.image.replace(/-bottle\.webp$/, "-mask.png"),document.baseURI).href}")`);
  stage.style.setProperty("--size",size+"cqw");
  stage.style.setProperty("--left",left+"cqw");
  stage.style.setProperty("--top",top+"cqw");
  stage.style.setProperty("--foot",foot+"%");
  image.classList.add("shop-pack");
  if (product.packLight) image.style.setProperty("--pack-light", product.packLight);
  if(product.hasTexture){
    const texture=document.createElement("img");
    texture.className="shop-texture";texture.alt=product.name+" texture";texture.loading="lazy";
    texture.src="images/shop/"+product.id+"-texture.webp";stage.append(texture);
    const toggle=document.createElement("button");
    toggle.type="button";toggle.className="shop-toggle";toggle.setAttribute("aria-label","View texture of "+product.name);
    toggle.title="View texture";
    toggle.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="M19.5 4.5c.8 4.7-.7 10.5-5.4 13.5-3.7 2.4-8.2 1.8-9.1-1.2-.9-3.1 2.3-5.6 5.9-6.7 3.5-1.1 6.4-2.7 8.6-5.6Z"/><path d="M8.4 15.8c2.7-2.1 5.2-2 8.2-5.4"/></svg>';
    toggle.setAttribute("aria-pressed","false");
    toggle.onclick=()=>{
      const active=frame.classList.toggle("is-texture");
      toggle.setAttribute("aria-pressed",String(active));toggle.title=active?"View packaging":"View texture";
    };
    frame.append(toggle);
    if(!linked)stage.tabIndex=0;
  }
  if(linked){
    const more=document.createElement("span");more.className="shop-more";more.textContent="Learn more";stage.append(more);
    stage.setAttribute("aria-label","Learn more about "+product.name);
  }
}

function renderProductsPage() {
  const gridEl = document.getElementById("productsGrid");
  const countEl = document.getElementById("resultCount");

  if (!gridEl || !countEl) return;

  const filtered = PRODUCTS.filter(matchesFilters);
  countEl.textContent = `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;

  gridEl.innerHTML = "";

  filtered.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    const productUrl = `product.html?id=${encodeURIComponent(p.id)}`;
    const imgArea = document.createElement("a");
    imgArea.href = productUrl;
    imgArea.setAttribute("aria-label", p.name);
    imgArea.className = "img-area";

    const photoFrame=document.createElement("div");
    photoFrame.className="shop-photo-frame";photoFrame.append(imgArea);
    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image;
      img.alt = getAltText(p.id) || p.name;
      img.loading = "lazy";
      imgArea.appendChild(img);
      setShopPhoto(imgArea,photoFrame,img,p,true);
    } else {
      const ph = document.createElement("div");
      ph.className = "img-ph";
      imgArea.appendChild(ph);
    }

    const body = document.createElement("div");
    body.className = "card-body";

    const title = document.createElement("h3");
    title.className = "title";
    const link = document.createElement("a");
    link.href = productUrl;
    link.textContent = p.name;
    title.appendChild(link);

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = money(p.variants[0].price);

    const category = document.createElement("p");
    category.className = "product-kind";
    category.textContent = p.productType.join(" · ");

    const best = document.createElement("p");
    best.className = "bestfor";
    const bestLabel = document.createElement("strong");
    bestLabel.textContent = "Best for";
    best.append(bestLabel, bestForLine(p));

    const actions = document.createElement("div");
    actions.className = "card-actions";

    let selectedVariantIndex = 0;

    if (p.variants.length > 1) {
      const variantSelect = document.createElement("select");
      variantSelect.className = "card-variant";
      variantSelect.setAttribute("aria-label", `Choose a size for ${p.name}`);

      p.variants.forEach((variant, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = variant.name;
        variantSelect.appendChild(option);
      });

      variantSelect.addEventListener("click", (event) => event.stopPropagation());
      variantSelect.addEventListener("keydown", (event) => event.stopPropagation());
      variantSelect.addEventListener("change", (event) => {
        event.stopPropagation();
        selectedVariantIndex = Number(variantSelect.value);
        price.textContent = money(p.variants[selectedVariantIndex].price);
      });
      const sizeLabel = document.createElement("div");
      sizeLabel.className = "size-row";
      sizeLabel.append("Size", variantSelect);
      actions.appendChild(sizeLabel);
    }

    const addButton = document.createElement("button");
    addButton.className = "card-add-button";
    addButton.type = "button";
    addButton.textContent = "Add to Routine";
    addButton.setAttribute("aria-label", `Add ${p.name} to your routine`);
    addButton.addEventListener("click", (event) => {
      event.stopPropagation();
      addToCart(p, p.variants[selectedVariantIndex], addButton);
    });
    addButton.addEventListener("keydown", (event) => event.stopPropagation());
    actions.appendChild(addButton);
    const detailsLink = document.createElement("a");
    detailsLink.className = "card-details-link";
    detailsLink.href = productUrl;
    detailsLink.textContent = "Learn more";
    detailsLink.setAttribute("aria-label","Learn more about "+p.name);
    actions.appendChild(detailsLink);

    body.appendChild(category);
    body.appendChild(title);
    body.appendChild(price);
    body.appendChild(best);
    body.appendChild(actions);

    card.appendChild(photoFrame);
    card.appendChild(body);
    gridEl.appendChild(card);
  });
}

function initProductsPage() {
  const gridEl = document.getElementById("productsGrid");
  if (!gridEl) return;

  const drawer = document.getElementById("filterDrawer");
  const overlay = document.getElementById("overlay");
  const filterToggleBtn = document.getElementById("filterToggle");
  const closeDrawerBtn = document.getElementById("closeDrawer");
  const clearBtn = document.getElementById("clearFilters");

  buildCheckboxGroup(document.getElementById("skinTypeFilters"), "skinType", FILTERS.skinType);
  buildCheckboxGroup(document.getElementById("concernFilters"), "concerns", FILTERS.concerns);
  buildCheckboxGroup(document.getElementById("productTypeFilters"), "productType", FILTERS.productType);

  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add("open");
    overlay.classList.add("show");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove("open");
    overlay.classList.remove("show");
    drawer.setAttribute("aria-hidden", "true");
  }

  if (filterToggleBtn) filterToggleBtn.addEventListener("click", openDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      Object.values(state.selected).forEach((set) => set.clear());
      document.querySelectorAll("#filterDrawer input[type='checkbox']").forEach((cb) => {
        cb.checked = false;
      });
      renderProductsPage();
    });
  }

  renderProductsPage();
}

document.addEventListener("DOMContentLoaded", () => {
  injectCartUI();
  initProductsPage();
});
