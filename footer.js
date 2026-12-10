document.addEventListener("DOMContentLoaded", function () {
  const footer = document.getElementById("footer");

  if (!footer) return;

  footer.innerHTML = `
    <footer class="site-footer">

      <div class="footer-container">

        <div class="footer-about">
          <h2>TEHREEM</h2>
          <p>BUILDING MATERIAL</p>
          <p>
            Your building material supply partner
            in Sharjah, UAE.
          </p>
        </div>

        <div class="footer-links">
          <h3>Quick Links</h3>
          <a href="index.html">Home</a>
          <a href="about.html">About Us</a>
          <a href="shop.html">Shop</a>
          <a href="contact.html">Contact Us</a>
        </div>

        <div class="footer-links">
          <h3>Information</h3>
          <a href="quote.html">Request a Quote</a>
          <a href="terms.html">Terms & Conditions</a>
          <a href="privacy.html">Privacy Policy</a>
        </div>

        <div class="footer-contact">
          <h3>Contact</h3>
          <p>Al Sajaa Industrial Area</p>
          <p>Sharjah, United Arab Emirates</p>
          <a href="contact.html">Contact Details</a>
        </div>

      </div>

      <div class="footer-bottom">
        <p>
          © ${new Date().getFullYear()} Tehreem Building Material.
          All rights reserved.
        </p>
      </div>

    </footer>
  `;
});
