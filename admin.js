
const STORAGE_KEY = "tehreemBuildingMaterialDraft";

// Load saved products or use the original products.js file.
let products;

try {
    const savedProducts = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
    );

    products = Array.isArray(savedProducts)
        ? savedProducts
        : PRODUCTS.map(product => ({ ...product }));
} catch (error) {
    products = PRODUCTS.map(product => ({ ...product }));
}

let editingId = null;

// Get HTML elements.
const form = document.getElementById("productForm");
const nameInput = document.getElementById("productName");
const categoryInput = document.getElementById("productCategory");
const priceInput = document.getElementById("productPrice");
const imageInput = document.getElementById("productImage");
const descriptionInput = document.getElementById("productDescription");

const imagePreview = document.getElementById("imagePreview");
const productsContainer = document.getElementById("adminProducts");
const message = document.getElementById("adminMessage");

const copyButton = document.getElementById("copyProductsJson");

// Save products in the browser.
function saveDraft() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// Show a message.
function showMessage(text) {
    message.textContent = text;
}

// Update image preview.
function updatePreview() {
    const filename = imageInput.value.trim();

    imagePreview.src = filename
        ? "images/" + filename
        : "";

    imagePreview.onerror = function () {
        imagePreview.removeAttribute("src");
    };
}

imageInput.addEventListener("input", updatePreview);

// Display all products.
function renderProducts() {
    productsContainer.innerHTML = "";

    document.getElementById("productCount").textContent =
        products.length + " products";

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "admin-product";

        const image = document.createElement("img");
        image.src = "images/" + product.image;
        image.alt = product.name;

        image.onerror = function () {
            this.alt = "Image not found: " + product.image;
        };

        const title = document.createElement("h3");
        title.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const price = document.createElement("p");
        price.textContent = "Price: " + product.price;

        const description = document.createElement("p");
        description.textContent = product.description;

        const actions = document.createElement("div");
        actions.className = "product-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editProduct(product.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteProduct(product.id);
        });

        actions.append(editButton, deleteButton);

        card.append(
            image,
            title,
            category,
            price,
            description,
            actions
        );

        productsContainer.appendChild(card);
    });
}

// Clear the product form.
function resetForm() {
    form.reset();
    editingId = null;

    document.getElementById("formTitle").textContent =
        "Add New Product";

    document.getElementById("cancelEdit").hidden = true;

    imagePreview.removeAttribute("src");
}

// Add or update a product.
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const category = categoryInput.value.trim();
    const price = priceInput.value.trim();
    const image = imageInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!name || !category || !price || !image || !description) {
        showMessage("Please fill in every field.");
        return;
    }

    if (editingId) {
        const product = products.find(
            item => item.id === editingId
        );

        if (product) {
            product.name = name;
            product.category = category;
            product.price = price;
            product.image = image;
            product.description = description;
        }

        showMessage("Product updated in your local draft.");

    } else {
        const id = name.toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") + "-" + Date.now();

        products.push({
            id,
            name,
            category,
            price,
            image,
            description
        });

        showMessage("Product added to your local draft.");
    }

    saveDraft();
    renderProducts();
    resetForm();
});

// Edit a product.
function editProduct(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    editingId = id;

    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    imageInput.value = product.image;
    descriptionInput.value = product.description;

    document.getElementById("formTitle").textContent =
        "Edit Product";

    document.getElementById("cancelEdit").hidden = false;

    updatePreview();

    showMessage("Editing " + product.name);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete a product.
function deleteProduct(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    if (!confirm(
        "Delete " + product.name + " from your local draft?"
    )) {
        return;
    }

    products = products.filter(item => item.id !== id);

    if (editingId === id) {
        resetForm();
    }

    saveDraft();
    renderProducts();

    showMessage("Product deleted from your local draft.");
}

// Cancel editing.
document.getElementById("cancelEdit")
    .addEventListener("click", resetForm);

// Download products.js.
document.getElementById("downloadProducts")
    .addEventListener("click", function () {

        const fileContent =
            "const PRODUCTS = " +
            JSON.stringify(products, null, 2) +
            ";\n";

        const blob = new Blob([fileContent], {
            type: "text/javascript"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "products.js";
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        document.getElementById("publishMessage").textContent =
            "Your products.js file is ready to upload to GitHub.";
    });

// Copy product information for GitHub Actions.
if (copyButton) {
    copyButton.addEventListener("click", async function () {
        const productsJson = JSON.stringify(products, null, 2);

        const publishMessage =
            document.getElementById("publishMessage");

        try {
            await navigator.clipboard.writeText(productsJson);

            publishMessage.textContent =
                "Products JSON copied! Paste it into GitHub Actions.";

        } catch (error) {
            const textArea = document.createElement("textarea");

            textArea.value = productsJson;

            document.body.appendChild(textArea);
            textArea.select();

            const copied = document.execCommand("copy");

            textArea.remove();

            publishMessage.textContent = copied
                ? "Products JSON copied! Paste it into GitHub Actions."
                : "Copy failed. Please try again.";
        }
    });
}

// Reset local draft.
document.getElementById("resetProducts")
    .addEventListener("click", function () {

        if (!confirm(
            "Discard your local draft and reload products from products.js?"
        )) {
            return;
        }

        localStorage.removeItem(STORAGE_KEY);

        products = PRODUCTS.map(product => ({ ...product }));

        resetForm();
        renderProducts();

        document.getElementById("publishMessage").textContent =
            "Your local draft has been reset.";
    });

// Display products when the page opens.
renderProducts();
