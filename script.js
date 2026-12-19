AOS.init({
    once: true,
    duration: 650,
    easing: "ease-out-cubic"
});

const TELEGRAM_USERNAME = "aeroforceprofessional";

// O'zbekistondagi o'rtacha bozor narxlari va tayyor rasmlar
const products = [
    {
        id: 1,
        title: "AeroForce Kichik Kluch Nabor (16 talik, Cr-V)",
        price: 245000,
        oldPrice: 295000,
        category: "nabor",
        rating: 4.9,
        reviews: 124,
        discount: "-17%",
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 2,
        title: "Gidravlik Damkrat 2 Tonna (Butilochniy)",
        price: 340000,
        oldPrice: 390000,
        category: "damkrat",
        rating: 4.8,
        reviews: 89,
        discount: "-13%",
        image: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 3,
        title: "Avtomobil Havo Kompressori 12V",
        price: 261000,
        oldPrice: 310000,
        category: "aksessuar",
        rating: 4.7,
        reviews: 112,
        discount: "-16%",
        image: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 4,
        title: "Kluchlar To'plami (10 talik, Chrome-Vanadium)",
        price: 190000,
        oldPrice: 230000,
        category: "nabor",
        rating: 4.9,
        reviews: 78,
        discount: "-17%",
        image: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 5,
        title: "Podkatnoy Gidravlik Damkrat 2 Tonna",
        price: 700000,
        oldPrice: 790000,
        category: "damkrat",
        rating: 4.9,
        reviews: 53,
        discount: "-11%",
        image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 6,
        title: "AeroForce Professional Kluch Nabor (110 talik)",
        price: 1160000,
        oldPrice: 1350000,
        category: "nabor",
        rating: 5.0,
        reviews: 95,
        discount: "-14%",
        image: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 7,
        title: "Dinamometrik Kluch 1/2 (Professional)",
        price: 410000,
        oldPrice: 480000,
        category: "nabor",
        rating: 4.8,
        reviews: 41,
        discount: "-15%",
        image: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=700&q=80"
    },
    {
        id: 8,
        title: "Akkumulyatorli Gaykovert va Shurupovert 21V",
        price: 680000,
        oldPrice: 780000,
        category: "aksessuar",
        rating: 4.9,
        reviews: 140,
        discount: "-13%",
        image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=700&q=80"
    }
];

let cart = [];
let wishlist = [];
let currentCategory = "all";
let showOnlyWishlist = false;

function formatPrice(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

function bumpBadge(id) {
    const el = document.getElementById(id);
    el.classList.remove("bump");
    void el.offsetWidth;
    el.classList.add("bump");
}

function getFilteredProducts() {
    const query = document.getElementById("searchInput").value.toLowerCase().trim();
    return products.filter(p => {
        const matchCat = currentCategory === "all" || p.category === currentCategory;
        const matchSearch = p.title.toLowerCase().includes(query);
        const matchWish = !showOnlyWishlist || wishlist.includes(p.id);
        return matchCat && matchSearch && matchWish;
    });
}

function renderProducts(list) {
    const grid = document.getElementById("productsGrid");
    document.getElementById("productCountText").textContent = `${list.length} ta mahsulot`;

    if (list.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding: 40px; color:#64748B;">Mahsulot topilmadi.</p>`;
        return;
    }

    grid.innerHTML = list.map((p, index) => {
        const isLiked = wishlist.includes(p.id);
        const monthly = Math.round(p.price / 12);
        return `
            <div class="product-card" data-aos="fade-up" data-aos-delay="${(index % 4) * 70}">
                <div class="product-img">
                    <span class="discount-badge">${p.discount}</span>
                    <button class="like-btn ${isLiked ? "liked" : ""}" type="button" onclick="toggleWishlist(${p.id})" title="Saralangan">
                        <i class="${isLiked ? "fa-solid" : "fa-regular"} fa-heart"></i>
                    </button>
                    <img src="${p.image}" alt="${p.title}" loading="lazy">
                </div>
                <div class="product-body">
                    <h3 class="product-title">${p.title}</h3>
                    <div class="product-rating">
                        <i class="fa-solid fa-star"></i> ${p.rating} (${p.reviews} sharh)
                    </div>
                    <span class="installment">${formatPrice(monthly)} / oyiga</span>
                    <div class="product-footer">
                        <div>
                            <span class="old-price">${formatPrice(p.oldPrice)}</span>
                            <span class="price">${formatPrice(p.price)}</span>
                        </div>
                        <button class="add-cart-btn" type="button" onclick="addToCart(${p.id})" title="Savatchaga qo'shish">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    if (window.AOS) AOS.refreshHard();
}

window.addToCart = function(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    cart.push(product);
    updateCartUI();
    bumpBadge("cartCount");
    showToast("Savatchaga qo'shildi!");
};

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    updateCartUI();
};

function updateCartUI() {
    document.getElementById("cartCount").textContent = cart.length;
    const container = document.getElementById("cartItems");
    const totalEl = document.getElementById("cartTotal");

    if (cart.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:#64748B; margin-top:40px;">Savatchangiz bo'sh</p>`;
        totalEl.textContent = "0 so'm";
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    container.innerHTML = cart.map((item, idx) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">${formatPrice(item.price)}</div>
            </div>
            <button class="remove-btn" type="button" onclick="removeFromCart(${idx})">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join("");

    totalEl.textContent = formatPrice(total);
}

window.toggleWishlist = function(id) {
    if (wishlist.includes(id)) {
        wishlist = wishlist.filter(item => item !== id);
        showToast("Saralanganlardan olib tashlandi");
    } else {
        wishlist.push(id);
        showToast("Saralanganlarga qo'shildi!");
    }
    document.getElementById("wishlistCount").textContent = wishlist.length;
    bumpBadge("wishlistCount");
    renderProducts(getFilteredProducts());
};

document.getElementById("wishlistBtn").addEventListener("click", (e) => {
    showOnlyWishlist = !showOnlyWishlist;
    e.currentTarget.classList.toggle("active-filter", showOnlyWishlist);
    renderProducts(getFilteredProducts());
    showToast(showOnlyWishlist ? "Faqat saralangan mahsulotlar" : "Barcha mahsulotlar");
});

document.querySelectorAll(".cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = btn.dataset.category;
        renderProducts(getFilteredProducts());
    });
});

document.getElementById("searchInput").addEventListener("input", () => renderProducts(getFilteredProducts()));
document.getElementById("searchBtn").addEventListener("click", () => renderProducts(getFilteredProducts()));

const cartModal = document.getElementById("cartModal");
document.getElementById("openCartBtn").addEventListener("click", () => cartModal.classList.add("active"));
document.getElementById("closeCartBtn").addEventListener("click", () => cartModal.classList.remove("active"));
cartModal.addEventListener("click", (e) => {
    if (e.target === cartModal) cartModal.classList.remove("active");
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Avval savatchaga mahsulot qo'shing!");
        return;
    }

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const itemsText = cart
        .map((item, i) => `${i + 1}. ${item.title} — ${formatPrice(item.price)}`)
        .join("\n");

    const text = encodeURIComponent(
        `Assalomu alaykum! AeroForce Pro saytidan buyurtma:\n\n${itemsText}\n\nJami: ${formatPrice(total)}`
    );

    cartModal.classList.remove("active");
    showToast(`@${TELEGRAM_USERNAME} ochilmoqda...`);
    window.open(`https://t.me/${TELEGRAM_USERNAME}?text=${text}`, "_blank", "noopener");
});

const contactModal = document.getElementById("contactModal");
document.getElementById("openContactModal").addEventListener("click", () => contactModal.classList.add("active"));
document.getElementById("closeContactModal").addEventListener("click", () => contactModal.classList.remove("active"));
document.getElementById("goToFormBtn").addEventListener("click", () => contactModal.classList.remove("active"));
contactModal.addEventListener("click", (e) => {
    if (e.target === contactModal) contactModal.classList.remove("active");
});

document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const user = document.getElementById("contactUser").value.trim();
    const msg = document.getElementById("contactMsg").value.trim();

    const text = encodeURIComponent(
        `AeroForce Pro saytidan murojaat:\nIsm: ${name}\nProfil: ${user}\nXabar: ${msg}`
    );

    showToast("Telegramga yuborilmoqda...");
    window.open(`https://t.me/${TELEGRAM_USERNAME}?text=${text}`, "_blank", "noopener");
    e.target.reset();
});

renderProducts(products);
updateCartUI();
