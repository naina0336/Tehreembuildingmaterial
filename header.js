
document.addEventListener("DOMContentLoaded", function () {
  const header = document.getElementById("header");

  if (!header) return;

  // Add website header
  header.innerHTML = `
    <header class="site-header">
      <div class="header-container">

        <a href="index.html" class="logo">
          <img src="Logo.png" alt="Tehreem Building Material Logo">
          <span>
            TEHREEM
            <small>BUILDING MATERIAL</small>
          </span>
        </a>

        <button class="menu-toggle" id="menuToggle" aria-label="Open menu">
          ☰
        </button>

        <nav class="navigation" id="navigation">
          <a href="index.html">Home</a>
          <a href="about.html">About Us</a>
          <a href="shop.html">Shop</a>
          <a href="contact.html">Contact</a>
          <a href="quote.html" class="nav-quote">Get a Quote</a>
        </nav>

      </div>
    </header>
  `;

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  menuToggle.addEventListener("click", function () {
    navigation.classList.toggle("active");
  });
});
