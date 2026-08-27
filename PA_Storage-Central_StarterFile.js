/*
    Author:Ahnayha Cuffee
    Date:08/27/2026
    Purpose:This file controls the functionality of the Willow & Pine Crafts
    website. It manages the products, shopping cart, inventory, browser storage,
    checkout process, and user interactions.
*/


// ========================================
// PRODUCT DATA
// ========================================

const defaultProducts = [
    {
        id: 1,
        name: "Handmade Ceramic Mug",
        price: 28.00,
        stock: 8,
        image: "images/mug.png",
        description: "A handmade ceramic mug with a simple and natural design."
    },
    {
        id: 2,
        name: "Macrame Wall Hanging",
        price: 45.00,
        stock: 5,
        image: "images/macrame.png",
        description: "A decorative handmade macrame wall hanging for any room."
    },
    {
        id: 3,
        name: "Soy Wax Candle",
        price: 18.00,
        stock: 10,
        image: "images/candle.png",
        description: "A hand-poured candle with a relaxing scent."
    },
    {
        id: 4,
        name: "Handmade Bookmark",
        price: 12.00,
        stock: 15,
        image: "images/bookmark.png",
        description: "A handmade bookmark that adds a creative touch to your favorite books."
    },
    {
        id: 5,
        name: "Handcrafted Coasters",
        price: 22.00,
        stock: 6,
        image: "images/coasters.png",
        description: "A set of handcrafted coasters that are both useful and decorative."
    },
    {
        id: 6,
        name: "Knitted Scarf",
        price: 32.00,
        stock: 7,
        image: "images/scarf.png",
        description: "A soft handmade knitted scarf for cooler weather."
    }
];


// ========================================
// LOAD OR CREATE INVENTORY
// ========================================

let products = JSON.parse(localStorage.getItem("products"));

if (!products) {
    products = defaultProducts;
    localStorage.setItem("products", JSON.stringify(products));
}


// ========================================
// LOAD OR CREATE CART
// ========================================

let cart = JSON.parse(localStorage.getItem("cart")) || [];


// ========================================
// SESSION STORAGE
// TRACKS NUMBER OF ITEMS ADDED
// ========================================

let sessionItemsAdded =
    parseInt(sessionStorage.getItem("itemsAdded")) || 0;


// ========================================
// GET PAGE ELEMENTS
// ========================================

const main = document.querySelector("main");


// ========================================
// CREATE PRODUCT SECTION
// ========================================

const productSection = document.createElement("section");

productSection.className = "products-section";

productSection.innerHTML = `
    <h2>Handmade Products</h2>
    <p>Browse our collection of handmade crafts.</p>
    <div id="product-list" class="product-list"></div>
`;

main.appendChild(productSection);


// ========================================
// CREATE CART SECTION
// ========================================

const cartSection = document.createElement("section");

cartSection.className = "cart-section";

cartSection.innerHTML = `
    <h2>Shopping Cart</h2>

    <p>
        Items in Cart:
        <span id="cart-count">0</span>
    </p>

    <p>
        Items Added This Session:
        <span id="session-count">0</span>
    </p>

    <div id="cart-items"></div>

    <h3>
        Cart Total:
        $<span id="cart-total">0.00</span>
    </h3>

    <button id="clear-cart">Clear Cart</button>
    <button id="checkout">Checkout</button>

    <p id="purchase-message"></p>
`;

main.appendChild(cartSection);


// ========================================
// GET NEW ELEMENTS
// ========================================

const productList = document.getElementById("product-list");

const cartItems = document.getElementById("cart-items");

const cartCount = document.getElementById("cart-count");

const cartTotal = document.getElementById("cart-total");

const sessionCount = document.getElementById("session-count");

const clearCartButton = document.getElementById("clear-cart");

const checkoutButton = document.getElementById("checkout");

const purchaseMessage = document.getElementById("purchase-message");


// ========================================
// SAVE DATA
// ========================================

function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}


function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}


// ========================================
// DISPLAY PRODUCTS
// ========================================

function displayProducts() {

    productList.innerHTML = "";

    products.forEach(product => {

        const productCard = document.createElement("article");

        productCard.className = "product-card";

        if (product.stock === 0) {
            productCard.classList.add("out-of-stock");
            productCard.title = "Out of Stock";
        }

        productCard.innerHTML = `
            <img
                src="${product.image}"
                alt="${product.name}"
            >

            <h3>${product.name}</h3>

            <p>${product.description}</p>

            <p>
                <strong>Price:</strong>
                $${product.price.toFixed(2)}
            </p>

            <p>
                <strong>Available Stock:</strong>
                ${product.stock}
            </p>

            <button
                class="add-button"
                data-id="${product.id}"
                ${product.stock === 0 ? "disabled" : ""}
                title="${product.stock === 0 ? "Out of Stock" : "Add to Cart"}"
            >
                ${product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </button>
        `;

        productList.appendChild(productCard);
    });


    // Add click events to Add to Cart buttons

    const addButtons =
        document.querySelectorAll(".add-button");

    addButtons.forEach(button => {

        button.addEventListener("click", () => {

            const productId =
                parseInt(button.dataset.id);

            addToCart(productId);

        });

    });

}


// ========================================
// ADD PRODUCT TO CART
// ========================================

function addToCart(productId) {

    const product =
        products.find(product =>
            product.id === productId
        );

    if (!product || product.stock <= 0) {
        return;
    }


    // Reduce available stock

    product.stock--;


    // Check if item is already in cart

    const cartItem =
        cart.find(item =>
            item.id === productId
        );


    if (cartItem) {

        cartItem.quantity++;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1
        });

    }


    // Update sessionStorage count

    sessionItemsAdded++;

    sessionStorage.setItem(
        "itemsAdded",
        sessionItemsAdded
    );


    // Save updated data

    saveProducts();

    saveCart();


    // Update the webpage

    displayProducts();

    displayCart();


    // Visual indication: temporarily changes the message
    // to confirm that a product was successfully added.

    purchaseMessage.textContent =
        `${product.name} was added to your cart!`;

    setTimeout(() => {

        purchaseMessage.textContent = "";

    }, 2000);

}


// ========================================
// DISPLAY CART
// ========================================

function displayCart() {

    cartItems.innerHTML = "";

    let totalItems = 0;

    let totalCost = 0;


    if (cart.length === 0) {

        cartItems.innerHTML =
            "<p>Your cart is empty.</p>";

    }


    cart.forEach(item => {

        const itemTotal =
            item.price * item.quantity;

        totalItems += item.quantity;

        totalCost += itemTotal;


        const cartItemElement =
            document.createElement("div");

        cartItemElement.className =
            "cart-item";


        cartItemElement.innerHTML = `

            <h3>${item.name}</h3>

            <p>
                Price:
                $${item.price.toFixed(2)}
            </p>

            <p>
                Quantity:
                ${item.quantity}
            </p>

            <button
                class="increase-button"
                data-id="${item.id}"
            >
                +
            </button>

            <button
                class="decrease-button"
                data-id="${item.id}"
            >
                -
            </button>

            <button
                class="remove-button"
                data-id="${item.id}"
            >
                Remove
            </button>

            <p>
                Item Total:
                $${itemTotal.toFixed(2)}
            </p>

        `;


        cartItems.appendChild(
            cartItemElement
        );

    });


    // Update totals

    cartCount.textContent =
        totalItems;

    cartTotal.textContent =
        totalCost.toFixed(2);

    sessionCount.textContent =
        sessionItemsAdded;


    // Increase quantity buttons

    document
        .querySelectorAll(".increase-button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    increaseQuantity(
                        parseInt(button.dataset.id)
                    );

                }
            );

        });


    // Decrease quantity buttons

    document
        .querySelectorAll(".decrease-button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    decreaseQuantity(
                        parseInt(button.dataset.id)
                    );

                }
            );

        });


    // Remove buttons

    document
        .querySelectorAll(".remove-button")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    removeFromCart(
                        parseInt(button.dataset.id)
                    );

                }
            );

        });

}


// ========================================
// INCREASE QUANTITY
// ========================================

function increaseQuantity(productId) {

    const product =
        products.find(product =>
            product.id === productId
        );


    const cartItem =
        cart.find(item =>
            item.id === productId
        );


    if (
        product &&
        cartItem &&
        product.stock > 0
    ) {

        cartItem.quantity++;

        product.stock--;

        saveProducts();

        saveCart();

        displayProducts();

        displayCart();

    }

}


// ========================================
// DECREASE QUANTITY
// ========================================

function decreaseQuantity(productId) {

    const product =
        products.find(product =>
            product.id === productId
        );


    const cartItem =
        cart.find(item =>
            item.id === productId
        );


    if (
        product &&
        cartItem
    ) {

        cartItem.quantity--;

        product.stock++;


        // Remove item when quantity reaches zero

        if (
            cartItem.quantity <= 0
        ) {

            cart =
                cart.filter(item =>
                    item.id !== productId
                );

        }


        saveProducts();

        saveCart();

        displayProducts();

        displayCart();

    }

}


// ========================================
// REMOVE PRODUCT FROM CART
// ========================================

function removeFromCart(productId) {

    const product =
        products.find(product =>
            product.id === productId
        );


    const cartItem =
        cart.find(item =>
            item.id === productId
        );


    if (
        product &&
        cartItem
    ) {

        // Return the reserved stock

        product.stock +=
            cartItem.quantity;


        cart =
            cart.filter(item =>
                item.id !== productId
            );


        saveProducts();

        saveCart();

        displayProducts();

        displayCart();

    }

}


// ========================================
// CLEAR CART
// ========================================

function clearCart() {

    cart.forEach(cartItem => {

        const product =
            products.find(product =>
                product.id === cartItem.id
            );


        if (product) {

            // Return products to stock

            product.stock +=
                cartItem.quantity;

        }

    });


    cart = [];


    saveProducts();

    saveCart();


    displayProducts();

    displayCart();


    purchaseMessage.textContent =
        "Your cart has been cleared.";

}


// ========================================
// CHECKOUT
// ========================================

function checkout() {

    if (cart.length === 0) {

        alert(
            "Your cart is empty."
        );

        return;

    }


    let totalItems = 0;

    let totalCost = 0;


    cart.forEach(item => {

        totalItems +=
            item.quantity;

        totalCost +=
            item.price * item.quantity;

    });


    // Save last purchased products in a cookie

    const purchasedProducts =
        cart.map(item => item.name)
            .join(", ");


    document.cookie =
        `lastPurchased=${encodeURIComponent(purchasedProducts)}; max-age=604800; path=/`;


    // Checkout confirmation

    alert(
        `Thank you for your purchase!\n\n` +
        `Total Items: ${totalItems}\n` +
        `Total Cost: $${totalCost.toFixed(2)}`
    );


    // Clear the cart after checkout

    cart = [];


    saveCart();


    purchaseMessage.textContent =
        "Checkout complete! Your cart has been cleared.";


    displayCart();

}


// ========================================
// BUTTON EVENTS
// ========================================

clearCartButton.addEventListener(
    "click",
    clearCart
);


checkoutButton.addEventListener(
    "click",
    checkout
);


// ========================================
// DISPLAY LAST PURCHASE
// ========================================

function getCookie(name) {

    const cookieName =
        `${name}=`;

    const cookies =
        document.cookie.split(";");


    for (
        let i = 0;
        i < cookies.length;
        i++
    ) {

        let cookie =
            cookies[i].trim();


        if (
            cookie.indexOf(cookieName) === 0
        ) {

            return decodeURIComponent(
                cookie.substring(
                    cookieName.length
                )
            );

        }

    }


    return null;

}


const lastPurchased =
    getCookie("lastPurchased");


if (lastPurchased) {

    const lastPurchaseMessage =
        document.createElement("p");


    lastPurchaseMessage.innerHTML =
        `<strong>Last Purchased:</strong> ${lastPurchased}`;


    main.appendChild(
        lastPurchaseMessage
    );

}


// ========================================
// INITIAL PAGE DISPLAY
// ========================================

displayProducts();

displayCart();