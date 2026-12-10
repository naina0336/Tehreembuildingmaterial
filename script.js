document.addEventListener("DOMContentLoaded", function () {

  // PRODUCT CARD
  function createProductCard(product) {
    return `
      <div class="product-card">
        <a href="product.html?id=${encodeURIComponent(product.id)}">
          <img src="${product.image}" alt="${product.name}">
          <h3>${product.name}</h3>
        </a>

        <p>${product.description}</p>
        <p><strong>${product.price}</strong></p>

        <a class="btn"
           href="product.html?id=${encodeURIComponent(product.id)}">
          View Details
        </a>
      </div>
    `;
  }

  // DISPLAY PRODUCTS
  function displayProducts(container, products) {
    if (!container) return;

    if (products.length === 0) {
      container.innerHTML = "<p>No products found.</p>";
      return;
    }

    container.innerHTML = products.map(createProductCard).join("");
  }

  // SHOP PAGE
  const shopProducts = document.getElementById("shopProducts");

  if (shopProducts) {
    displayProducts(shopProducts, PRODUCTS);
  }

  // CATEGORY PAGE
  const categoryTitle = document.getElementById("categoryTitle");
  const categoryProducts = document.getElementById("categoryProducts");

  if (categoryProducts) {
    const selectedCategory =
      new URLSearchParams(window.location.search).get("category");

    const filteredProducts = PRODUCTS.filter(function (product) {
      return product.category.toLowerCase() ===
        (selectedCategory || "").toLowerCase();
    });

    if (categoryTitle) {
      categoryTitle.textContent = selectedCategory || "Category";
    }

    displayProducts(categoryProducts, filteredProducts);
  }

  // PRODUCT DETAILS PAGE
  const productDetails = document.getElementById("productDetails");

  if (productDetails) {
    const productId =
      new URLSearchParams(window.location.search).get("id");

    const product = PRODUCTS.find(function (item) {
      return item.id === productId;
    });

    if (product) {
      productDetails.innerHTML = `
        <div class="product-details">
          <img src="${product.image}" alt="${product.name}">

          <div>
            <h1>${product.name}</h1>
            <p><strong>Category:</strong> ${product.category}</p>
            <p><strong>Price:</strong> ${product.price}</p>
            <p>${product.description}</p>

            <a class="btn"
               href="quote.html?product=${encodeURIComponent(product.name)}">
              Request a Quote
            </a>
          </div>
        </div>
      `;
    } else {
      productDetails.innerHTML =
        "<h2>Product Not Found</h2><p>Please return to our shop.</p>";
    }
  }

  // QUOTE FORM
  const quoteForm = document.getElementById("quoteForm");

  if (quoteForm) {
    const selectedProduct =
      new URLSearchParams(window.location.search).get("product");

    const categorySelect = document.getElementById("productCategory");

    if (selectedProduct && categorySelect) {
      const matchingOption = Array.from(categorySelect.options).find(
        option => option.value === selectedProduct
      );

      if (matchingOption) {
        categorySelect.value = selectedProduct;
      }
    }

    quoteForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("customerName").value;
      const email = document.getElementById("customerEmail").value;
      const phone = document.getElementById("customerPhone").value;
      const category = document.getElementById("productCategory").value;
      const quantity = document.getElementById("quantity").value;
      const message = document.getElementById("quoteMessage").value;

      const emailBody =
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Phone: " + phone + "\n" +
        "Product: " + category + "\n" +
        "Quantity: " + quantity + "\n\n" +
        "Additional Details:\n" + message;

      const mailto =
        "mailto:" + SITE_CONFIG.email +
        "?subject=" + encodeURIComponent("Quotation Request") +
        "&body=" + encodeURIComponent(emailBody);

      window.location.href = mailto;
    });
  }

  // PRODUCT SEARCH
  const searchInput = document.getElementById("productSearch");

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      const searchText = searchInput.value.toLowerCase();

      const results = PRODUCTS.filter(function (product) {
        return (
          product.name.toLowerCase().includes(searchText) ||
          product.category.toLowerCase().includes(searchText)
        );
      });

      const resultsContainer =
        document.getElementById("shopProducts");

      displayProducts(resultsContainer, results);
    });
  }

});
