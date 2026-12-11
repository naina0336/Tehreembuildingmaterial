
const OWNER = "naina0336";
const REPO = "Tehreembuildingmaterial";
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;

let githubToken = "";
let branch = "main";
let products = [];
let editingId = null;
let selectedImageFile = null;
let pendingImages = {};

const $ = id => document.getElementById(id);

function showMessage(id, message, isError = false) {
  const element = $(id);
  element.textContent = message;
  element.style.color = isError ? "#b3261e" : "#17633e";
}

async function githubRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${githubToken}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `GitHub error: ${response.status}`);
  }

  return data;
}

function decodeBase64(text) {
  const binary = atob(text.replace(/\n/g, ""));
  const bytes = Uint8Array.from(
    binary,
    character => character.charCodeAt(0)
  );
  return new TextDecoder().decode(bytes);
}

function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary);
}

async function getFile(path) {
  try {
    return await githubRequest(
      `${API}/contents/${path}?ref=${encodeURIComponent(branch)}`
    );
  } catch (error) {
    if (error.message.includes("404")) return null;
    throw error;
  }
}

/* Read products.js correctly */
async function loadProducts() {
  const file = await getFile("products.js");

  if (!file) {
    throw new Error("Could not find products.js.");
  }

  const source = decodeBase64(file.content);

  const match = source.match(
    /const\s+PRODUCTS\s*=\s*([\s\S]*?)\s*;?\s*$/
  );

  if (!match) {
    throw new Error("Could not read the PRODUCTS list.");
  }

  const jsonText = match[1].replace(
    /([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g,
    '$1"$2":'
  );

  products = JSON.parse(jsonText);

  if (!Array.isArray(products)) {
    throw new Error("Invalid products list.");
  }

  renderProducts();
}

async function writeFile(path, content, message, isBase64 = false) {
  const existing = await getFile(path);

  const body = {
    message,
    content: isBase64 ? content : encodeBase64(content),
    branch
  };

  if (existing && existing.sha) {
    body.sha = existing.sha;
  }

  return githubRequest(`${API}/contents/${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
}

/* Login with your GitHub token */
async function login(event) {
  event.preventDefault();

  const token = $("githubToken").value.trim();

  if (!token) return;

  $("loginButton").disabled = true;
  showMessage("loginMessage", "Checking your token...");

  githubToken = token;

  try {
    const repoInfo = await githubRequest(API);
    branch = repoInfo.default_branch || "main";

    await loadProducts();

    $("githubToken").value = "";
    $("loginPanel").classList.add("hidden");
    $("dashboard").classList.remove("hidden");

    showMessage("loginMessage", "");
  } catch (error) {
    githubToken = "";
    showMessage("loginMessage", error.message, true);
  } finally {
    $("loginButton").disabled = false;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

/* Display products */
function renderProducts() {
  $("productCount").textContent = `Products: ${products.length}`;

  const container = $("adminProducts");

  if (!products.length) {
    container.textContent = "No products added yet.";
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="product">
      <img
        src="images/${encodeURIComponent(product.image || "")}"
        alt="${escapeHTML(product.name)}"
        onerror="this.style.visibility='hidden'"
      >

      <div class="product-info">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.category)}</p>
        <p>${escapeHTML(product.price)}</p>
      </div>

      <div class="actions">
        <button type="button" data-edit="${escapeHTML(product.id)}">
          Edit
        </button>

        <button type="button" class="danger"
          data-delete="${escapeHTML(product.id)}">
          Delete
        </button>
      </div>
    </div>
  `).join("");
}

/* Reset product form */
function resetForm() {
  $("productForm").reset();
  $("productPrice").value = "Contact for Price";
  $("formTitle").textContent = "Add New Product";
  $("saveProductButton").textContent = "Add Product";
  $("cancelEditButton").classList.add("hidden");
  $("imagePreview").style.display = "none";
  $("currentImage").textContent = "";

  editingId = null;
  selectedImageFile = null;
}

/* Edit a product */
function editProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  editingId = id;
  selectedImageFile = null;

  $("productName").value = product.name;
  $("productCategory").value = product.category;
  $("productPrice").value = product.price;
  $("productDescription").value = product.description;

  $("formTitle").textContent = "Edit Product";
  $("saveProductButton").textContent = "Save Changes";
  $("cancelEditButton").classList.remove("hidden");

  $("currentImage").textContent =
    `Current picture: ${product.image || "No picture"}`;

  $("imagePreview").style.display = "none";
  $("productImageFile").value = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* Add or save a product */
function saveProduct(event) {
  event.preventDefault();

  const name = $("productName").value.trim();
  const category = $("productCategory").value.trim();
  const price = $("productPrice").value.trim();
  const description = $("productDescription").value.trim();

  if (!name || !category || !price || !description) {
    showMessage("formMessage", "Please fill in all product details.", true);
    return;
  }

  let product;

  if (editingId) {
    product = products.find(item => item.id === editingId);
  } else {
    product = { id: `product-${Date.now()}` };
    products.push(product);
  }

  if (selectedImageFile) {
    const extension = selectedImageFile.name.split(".").pop().toLowerCase();
    const safeName = name.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    product.image = `${safeName}-${Date.now()}.${extension}`;
    pendingImages[product.id] = selectedImageFile;
  }

  product.name = name;
  product.category = category;
  product.price = price;
  product.description = description;

  renderProducts();
  resetForm();

  showMessage(
    "formMessage",
    "Product saved in the dashboard. Click Publish Website to publish it."
  );
}

/* Convert an image to Base64 */
function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(String(reader.result).split(",")[1]);
    };

    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.readAsDataURL(file);
  });
}

/* Upload new product pictures */
async function uploadPendingImages() {
  for (const product of products) {
    const file = pendingImages[product.id];
    if (!file) continue;

    if (file.size > 5 * 1024 * 1024) {
      throw new Error(
        `${file.name} is too large. Please use an image under 5 MB.`
      );
    }

    const imageBase64 = await readFileAsBase64(file);

    await writeFile(
      `images/${product.image}`,
      imageBase64,
      `Upload product image: ${product.name}`,
      true
    );

    delete pendingImages[product.id];
  }
}

/* Publish products and pictures to GitHub */
async function publishWebsite() {
  if (!githubToken) {
    showMessage("publishMessage", "Please log in again.", true);
    return;
  }

  const button = $("publishButton");
  button.disabled = true;

  showMessage("publishMessage", "Publishing products and pictures...");

  try {
    await uploadPendingImages();

    const source =
      "const PRODUCTS = " + JSON.stringify(products, null, 2) + ";\n";

    await writeFile(
      "products.js",
      source,
      "Update website products"
    );

    showMessage(
      "publishMessage",
      "Published successfully! Your live website may take a few minutes to update."
    );
  } catch (error) {
    showMessage("publishMessage", error.message, true);
  } finally {
    button.disabled = false;
  }
}

/* Log out */
function logout() {
  githubToken = "";
  products = [];
  pendingImages = {};
  editingId = null;
  selectedImageFile = null;

  $("dashboard").classList.add("hidden");
  $("loginPanel").classList.remove("hidden");
  $("githubToken").value = "";

  resetForm();
  showMessage("loginMessage", "You have logged out.");
}

/* Connect dashboard buttons */
$("loginForm").addEventListener("submit", login);
$("productForm").addEventListener("submit", saveProduct);
$("cancelEditButton").addEventListener("click", resetForm);
$("publishButton").addEventListener("click", publishWebsite);
$("logoutButton").addEventListener("click", logout);

/* Image preview */
$("productImageFile").addEventListener("change", event => {
  const file = event.target.files[0];
  selectedImageFile = file || null;

  if (!file) {
    $("imagePreview").style.display = "none";
    return;
  }

  if (!file.type.startsWith("image/")) {
    selectedImageFile = null;
    event.target.value = "";
    showMessage("formMessage", "Please select an image file.", true);
    return;
  }

  $("imagePreview").src = URL.createObjectURL(file);
  $("imagePreview").style.display = "block";
});

/* Edit and delete buttons */
$("adminProducts").addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");

  if (editButton) {
    editProduct(editButton.dataset.edit);
  }

  if (deleteButton) {
    const id = deleteButton.dataset.delete;
    const product = products.find(item => item.id === id);

    if (!product) return;

    if (confirm(`Delete ${product.name}?`)) {
      products = products.filter(item => item.id !== id);
      delete pendingImages[id];

      renderProducts();

      showMessage(
        "formMessage",
        "Product removed from the dashboard. Publish to apply the change."
      );
    }
  }
});
