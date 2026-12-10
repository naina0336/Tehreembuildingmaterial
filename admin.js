
document.addEventListener("DOMContentLoaded", function () {

  const form = document.getElementById("adminProductForm");
  const productList = document.getElementById("adminProductList");
  const message = document.getElementById("adminMessage");

  if (!form || !productList) return;

  function getProducts() {
    try {
      return JSON.parse(
        localStorage.getItem("tehreemDemoProducts")
      ) || [];
    } catch {
      return [];
    }
  }

  function displayProducts() {

    const products = getProducts();

    if (products.length === 0) {
      productList.innerHTML =
        "<p>No products have been added yet.</p>";
      return;
    }

    productList.innerHTML = products.map(product => `
      <div class="product-card">

        <img
          src="${product.image || "images/banner.jpg"}"
          alt="${product.name}"
          onerror="this.src='images/banner.jpg'"
        >

        <h3>${product.name}</h3>

        <p>${product.category}</p>

        <p>${product.description}</p>

        <button
          class="btn btn-primary"
          data-delete-id="${product.id}"
          type="button"
        >
          Delete Product
        </button>

      </div>
    `).join("");
  }

  form.addEventListener("submit", function (event) {

    event.preventDefault();

    const products = getProducts();

    const name = document.getElementById(
      "adminProductName"
    ).value.trim();

    const category = document.getElementById(
      "adminProductCategory"
    ).value.trim();

    const image = document.getElementById(
      "adminProductImage"
    ).value.trim();

    const description = document.getElementById(
      "adminProductDescription"
    ).value.trim();

    if (!name || !category) {
      message.textContent =
        "Please enter the product name and category.";
      return;
    }

    const newProduct = {
      id: Date.now(),
      name: name,
      category: category,
      image: image,
      description: description
    };

    products.push(newProduct);

    localStorage.setItem(
      "tehreemDemoProducts",
      JSON.stringify(products)
    );

    form.reset();

    message.textContent =
      "Product added successfully in this browser.";

    displayProducts();

  });

  productList.addEventListener("click", function (event) {

    const button = event.target.closest("[data-delete-id]");

    if (!button) return;

    const id = Number(button.dataset.deleteId);

    const updatedProducts = getProducts().filter(
      product => product.id !== id
    );

    localStorage.setItem(
      "tehreemDemoProducts",
      JSON.stringify(updatedProducts)
    );

    displayProducts();

  });

  displayProducts();

});

