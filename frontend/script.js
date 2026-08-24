const API = "http://127.0.0.1:8000";


// =============================
// SHOPPING LIST
// =============================

async function loadItems() {
    try {
        const response = await fetch(`${API}/items`);
        const data = await response.json();

        const list = document.getElementById("shoppingList");

        if (!data.items || data.items.length === 0) {
            list.innerHTML = "<p>No items yet.</p>";
            return;
        }

        list.innerHTML = "";

        data.items.forEach(item => {
            const div = document.createElement("div");

            div.className = "item";

            div.innerHTML = `
                <div class="item-info">
                    <strong>${item.name}</strong>
                    <span>Quantity: ${item.quantity}</span>
                    <span class="category">${item.category}</span>
                </div>

                <div class="item-actions">
                    <button onclick="updateQuantity('${item.name}', ${item.quantity})">
                        ✏️
                    </button>

                    <button class="delete-btn"
                            onclick="deleteItem('${item.name}')">
                        🗑️
                    </button>
                </div>
            `;

            list.appendChild(div);
        });

    } catch (error) {
        console.error(error);

        document.getElementById("status").textContent =
            "Unable to connect to the backend.";
    }
}


// =============================
// ADD ITEM
// =============================

async function addItem() {

    const name =
        document.getElementById("itemName").value.trim();

    const quantity =
        Number(document.getElementById("itemQuantity").value);

    const category =
        document.getElementById("itemCategory").value.trim() || "Other";

    if (!name) {
        alert("Please enter an item name.");
        return;
    }

    if (quantity < 1) {
        alert("Quantity must be at least 1.");
        return;
    }

    try {

        const response = await fetch(`${API}/items`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name,
                quantity: quantity,
                category: category
            })
        });

        if (!response.ok) {
            throw new Error("Failed to add item");
        }

        document.getElementById("itemName").value = "";
        document.getElementById("itemQuantity").value = 1;
        document.getElementById("itemCategory").value = "Other";

        document.getElementById("status").textContent =
            `${name} added successfully.`;

        loadItems();

    } catch (error) {

        console.error(error);

        document.getElementById("status").textContent =
            "Unable to add item.";
    }
}


// =============================
// DELETE ITEM
// =============================

async function deleteItem(name) {

    try {

        const response = await fetch(
            `${API}/items/${encodeURIComponent(name)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Failed to delete item");
        }

        document.getElementById("status").textContent =
            `${name} removed successfully.`;

        loadItems();

    } catch (error) {

        console.error(error);

        document.getElementById("status").textContent =
            "Unable to remove item.";
    }
}


// =============================
// UPDATE QUANTITY
// =============================

async function updateQuantity(name, oldQuantity) {

    const quantity = prompt(
        `Enter new quantity for ${name}:`,
        oldQuantity
    );

    if (quantity === null) {
        return;
    }

    const newQuantity = Number(quantity);

    if (!newQuantity || newQuantity < 1) {
        alert("Quantity must be at least 1.");
        return;
    }

    try {

        const response = await fetch(
            `${API}/items/${encodeURIComponent(name)}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    quantity: newQuantity
                })
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update item");
        }

        document.getElementById("status").textContent =
            `${name} updated successfully.`;

        loadItems();

    } catch (error) {

        console.error(error);

        document.getElementById("status").textContent =
            "Unable to update item.";
    }
}


// =============================
// TEXT COMMAND
// =============================

async function sendCommand() {

    const input =
        document.getElementById("commandInput");

    const command =
        input.value.trim();

    if (!command) {
        return;
    }

    try {

        const response = await fetch(`${API}/command`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                command: command
            })
        });

        const data = await response.json();

        document.getElementById("status").textContent =
            data.message || "Command processed.";

        input.value = "";

        loadItems();

    } catch (error) {

        console.error(error);

        document.getElementById("status").textContent =
            "Unable to process command.";
    }
}


// =============================
// VOICE RECOGNITION
// =============================

function startVoice() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        alert(
            "Voice recognition is not supported in this browser."
        );

        return;
    }

    const recognition =
        new SpeechRecognition();

    recognition.lang = "en-IN";

    recognition.interimResults = false;

    recognition.continuous = false;

    recognition.start();

    document.getElementById("status").textContent =
        "🎤 Listening... Speak now.";

    recognition.onresult = function(event) {

        const text =
            event.results[0][0].transcript;

        document.getElementById("commandInput").value =
            text;

        document.getElementById("status").textContent =
            "I heard: " + text +
            ". Check it and click Add.";
    };

    recognition.onerror = function(event) {

        console.error(event.error);

        document.getElementById("status").textContent =
            "Voice recognition failed. Please try again.";
    };
}


// =============================
// PRODUCT SEARCH
// =============================

async function searchProducts() {

    const query =
        document.getElementById("searchInput").value.trim();

    try {

        const response = await fetch(
            `${API}/products?query=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        const result =
            document.getElementById("searchResults");

        result.innerHTML = "";

        const products = data.results || [];

        if (products.length === 0) {

            result.innerHTML =
                "<p>No products found.</p>";

            return;
        }

        products.forEach(product => {

            const div = document.createElement("div");

            div.className = "result";

            div.innerHTML = `
                <strong>${product.name}</strong>
                <br>
                Category: ${product.category}
                <br>
                Price: ₹${product.price}
            `;

            result.appendChild(div);
        });

    } catch (error) {

        console.error(error);

        document.getElementById("searchResults").innerHTML =
            "<p>Unable to search products.</p>";
    }
}


// =============================
// RECOMMENDATIONS
// =============================

async function getRecommendations() {

    try {

        const response =
            await fetch(`${API}/recommendations`);

        const data = await response.json();

        const result =
            document.getElementById("recommendations");

        result.innerHTML = "";

        const recommendations =
            data.recommendations || [];

        if (recommendations.length === 0) {

            result.innerHTML =
                "<p>No recommendations yet.</p>";

            return;
        }

        recommendations.forEach(item => {

            const div = document.createElement("div");

            div.className = "result";

            div.innerHTML = `
                <strong>${item.name}</strong>
                <br>
                ${item.reason}
            `;

            result.appendChild(div);
        });

    } catch (error) {

        console.error(error);

        document.getElementById("recommendations").innerHTML =
            "<p>Unable to load recommendations.</p>";
    }
}


// =============================
// SUBSTITUTE SUGGESTIONS
// =============================

async function getSubstitutes() {

    const product =
        document.getElementById("substituteInput").value.trim();

    if (!product) {

        alert("Enter a product name.");

        return;
    }

    try {

        const response = await fetch(
            `${API}/substitutes/${encodeURIComponent(product)}`
        );

        const data = await response.json();

        const result =
            document.getElementById("substitutes");

        result.innerHTML = "";

        const substitutes =
            data.substitutes || [];

        if (substitutes.length === 0) {

            result.innerHTML =
                "<p>No substitutes found.</p>";

            return;
        }

        substitutes.forEach(item => {

            const div = document.createElement("div");

            div.className = "result";

            div.textContent = item;

            result.appendChild(div);
        });

    } catch (error) {

        console.error(error);

        document.getElementById("substitutes").innerHTML =
            "<p>Unable to find substitutes.</p>";
    }
}


// =============================
// INITIAL LOAD
// =============================

loadItems();