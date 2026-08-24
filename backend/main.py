from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="Voice Shopping Assistant API")

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Data Models
# -----------------------------

class ShoppingItem(BaseModel):
    name: str
    quantity: int
    category: str = "Other"


class UpdateItem(BaseModel):
    quantity: int
    category: Optional[str] = None


class VoiceCommand(BaseModel):
    command: str


# -----------------------------
# Temporary Shopping Data
# -----------------------------

items = []


# -----------------------------
# Product Data - INR
# -----------------------------

products = [
    {
        "name": "Milk",
        "category": "Dairy",
        "price": 60
    },
    {
        "name": "Bread",
        "category": "Bakery",
        "price": 45
    },
    {
        "name": "Eggs",
        "category": "Dairy",
        "price": 70
    },
    {
        "name": "Rice",
        "category": "Grains",
        "price": 80
    },
    {
        "name": "Toothpaste",
        "category": "Personal Care",
        "price": 100
    },
    {
        "name": "Soap",
        "category": "Personal Care",
        "price": 40
    },
    {
        "name": "Apple",
        "category": "Fruits",
        "price": 150
    },
    {
        "name": "Banana",
        "category": "Fruits",
        "price": 60
    },
    {
        "name": "Tomato",
        "category": "Vegetables",
        "price": 50
    },
    {
        "name": "Potato",
        "category": "Vegetables",
        "price": 40
    },
    {
        "name": "Chicken",
        "category": "Meat",
        "price": 220
    },
    {
        "name": "Butter",
        "category": "Dairy",
        "price": 60
    }
]


# -----------------------------
# Home
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "Voice Shopping Assistant API is running"
    }


# -----------------------------
# Add Shopping Item
# -----------------------------

@app.post("/items")
def add_item(item: ShoppingItem):

    # If item already exists, increase quantity
    for existing_item in items:

        if existing_item.name.lower() == item.name.lower():

            existing_item.quantity += item.quantity

            return {
                "message": "Item quantity updated",
                "item": existing_item
            }

    items.append(item)

    return {
        "message": "Item added successfully",
        "item": item
    }


# -----------------------------
# Get Shopping List
# -----------------------------

@app.get("/items")
def get_items():

    return {
        "count": len(items),
        "items": items
    }


# -----------------------------
# Update Shopping Item
# -----------------------------

@app.put("/items/{item_name}")
def update_item(
    item_name: str,
    data: UpdateItem
):

    for item in items:

        if item.name.lower() == item_name.lower():

            item.quantity = data.quantity

            if data.category:
                item.category = data.category

            return {
                "message": "Item updated successfully",
                "item": item
            }

    raise HTTPException(
        status_code=404,
        detail="Item not found"
    )


# -----------------------------
# Delete Shopping Item
# -----------------------------

@app.delete("/items/{item_name}")
def delete_item(item_name: str):

    for item in items:

        if item.name.lower() == item_name.lower():

            items.remove(item)

            return {
                "message": "Item removed successfully"
            }

    raise HTTPException(
        status_code=404,
        detail="Item not found"
    )


# -----------------------------
# Voice / Text Command
# -----------------------------

@app.post("/command")
def process_command(command: VoiceCommand):

    text = command.command.lower().strip()

    # -------------------------
    # Add command
    # -------------------------

    if text.startswith("add "):

        product_text = text[4:].strip()

        quantity = 1

        words = product_text.split()

        # Example: add 2 milk
        if words and words[0].isdigit():

            quantity = int(words[0])

            product_name = " ".join(words[1:])

        else:

            product_name = product_text

        category = "Other"

        # Find product category
        for product in products:

            if product["name"].lower() == product_name.lower():

                category = product["category"]

                product_name = product["name"]

                break

        new_item = ShoppingItem(
            name=product_name.title(),
            quantity=quantity,
            category=category
        )

        return add_item(new_item)

    # -------------------------
    # Remove command
    # -------------------------

    if text.startswith("remove "):

        product_name = text[7:].strip()

        return delete_item(product_name)

    # -------------------------
    # Show list command
    # -------------------------

    if "show" in text or "list" in text:

        return get_items()

    return {
        "message": "Command not understood",
        "command": command.command
    }


# -----------------------------
# Product Search
# -----------------------------

@app.get("/products")
def search_products(query: str = ""):

    if not query:

        return {
            "query": "",
            "results": products
        }

    results = [
        product
        for product in products

        if query.lower() in product["name"].lower()
        or query.lower() in product["category"].lower()
    ]

    return {
        "query": query,
        "results": results
    }


# -----------------------------
# Recommendations
# -----------------------------

@app.get("/recommendations")
def recommendations():

    if not items:

        return {
            "message": "Add some items to get recommendations",
            "recommendations": []
        }

    recommended = []

    categories = [
        item.category.lower()
        for item in items
    ]

    # Dairy recommendation
    if "dairy" in categories:

        recommended.append({
            "name": "Bread",
            "reason": "Commonly purchased with dairy products"
        })

    # Bakery recommendation
    if "bakery" in categories:

        recommended.append({
            "name": "Butter",
            "reason": "Commonly purchased with bakery items"
        })

    # Fruits recommendation
    if "fruits" in categories:

        recommended.append({
            "name": "Banana",
            "reason": "Popular fruit addition"
        })

    # Personal care recommendation
    if "personal care" in categories:

        recommended.append({
            "name": "Soap",
            "reason": "Common personal-care purchase"
        })

    # Vegetables recommendation
    if "vegetables" in categories:

        recommended.append({
            "name": "Rice",
            "reason": "Common household grocery item"
        })

    return {
        "recommendations": recommended
    }


# -----------------------------
# Substitute Suggestions
# -----------------------------

@app.get("/substitutes/{product_name}")
def substitutes(product_name: str):

    substitute_map = {

        "milk": [
            "Almond Milk",
            "Soy Milk",
            "Oat Milk"
        ],

        "bread": [
            "Whole Wheat Bread",
            "Multigrain Bread"
        ],

        "rice": [
            "Brown Rice",
            "Quinoa"
        ],

        "soap": [
            "Body Wash",
            "Hand Wash"
        ],

        "toothpaste": [
            "Herbal Toothpaste",
            "Sensitive Toothpaste"
        ],

        "butter": [
            "Margarine",
            "Olive Oil"
        ]
    }

    result = substitute_map.get(
        product_name.lower(),
        []
    )

    return {
        "product": product_name,
        "substitutes": result
    }