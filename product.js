(() => {
  function money(n) {
    return `$${Number(n).toFixed(2).replace(/\.00$/, "")}`;
  }

  const params = new URLSearchParams(window.location.search);
  const requestedProductId = params.get("id");
  const productId = requestedProductId === "cucumber-hydrating-tonerr"
    ? "cucumber-hydrating-toner"
    : requestedProductId;
  const product = window.PRODUCTS.find((p) => p.id === productId);

  if (!product) {
    document.querySelector(".product-page").innerHTML =
      "<p style='padding:40px;font-size:16px'>Product not found.</p>";
    return;
  }

  const imgEl = document.getElementById("productImage");
  const nameEl = document.getElementById("productName");
  const priceEl = document.getElementById("productPrice");
  const bestForEl = document.getElementById("productBestFor");
  const descEl = document.getElementById("productDescription");
  const variantSelect = document.getElementById("variantSelect");
  const addToCartBtn = document.querySelector(".add-to-cart");

  document.title = `${product.name} | Techniq Skin & Beauty`;
  const productUrl = `https://techniqskinandbeauty.com/product.html?id=${encodeURIComponent(product.id)}`;
  const metaDescription = document.getElementById("productMetaDescription");
  const canonical = document.getElementById("productCanonical");
  if (metaDescription) metaDescription.content = product.description;
  if (canonical) canonical.href = productUrl;
  const ogTitle = document.getElementById("productOgTitle");
  const ogDescription = document.getElementById("productOgDescription");
  const ogUrl = document.getElementById("productOgUrl");
  const ogImage = document.getElementById("productOgImage");
  if (ogTitle) ogTitle.content = `${product.name} | Techniq Skin & Beauty`;
  if (ogDescription) ogDescription.content = product.description;
  if (ogUrl) ogUrl.content = productUrl;
  if (ogImage && product.image) {
    ogImage.content = `https://techniqskinandbeauty.com/${product.image.replace(/^\/+/, "")}`;
  }

  const productStructuredData = document.createElement("script");
  productStructuredData.type = "application/ld+json";
  productStructuredData.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Product",
    name: product.name, description: product.description,
    image: new URL(product.image, "https://techniqskinandbeauty.com/").href,
    url: productUrl,
    offers: product.variants.map(variant => ({
      "@type": "Offer", name: variant.name, url: productUrl,
      priceCurrency: "USD", price: Number(variant.price).toFixed(2)
    }))
  });
  document.head.appendChild(productStructuredData);

  imgEl.src = product.image;
  imgEl.alt = window.getAltText(product.id) || product.name;

  setShopPhoto(imgEl.parentElement,imgEl.parentElement,imgEl,product,false);
  nameEl.textContent = product.name;
  descEl.textContent = product.description;

  const bestForLabel = document.createElement("strong");
  bestForLabel.textContent = "Best for ";
  bestForEl.replaceChildren(bestForLabel, product.bestFor);
  document.getElementById("productDirections").textContent = product.directions;

  variantSelect.innerHTML = "";

  product.variants.forEach((variant, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${variant.name} — ${money(variant.price)}`;
    if (index === 0) option.selected = true;
    variantSelect.appendChild(option);
  });

  priceEl.textContent = money(product.variants[0].price);

  variantSelect.addEventListener("change", () => {
    const selectedVariant = product.variants[Number(variantSelect.value)];
    priceEl.textContent = money(selectedVariant.price);
  });

  addToCartBtn.addEventListener("click", () => {
    const selectedVariant = product.variants[Number(variantSelect.value)];
    window.addToCart(product, selectedVariant, addToCartBtn);
  });
})();
