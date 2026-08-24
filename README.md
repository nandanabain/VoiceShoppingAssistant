# Voice Shopping Assistant

A web-based shopping assistant that allows users to manage their shopping list using text and voice commands.

## Features

- Add, update and delete shopping items
- Item categorization
- Voice commands
- Text commands
- Product search
- Product recommendations
- Substitute suggestions
- INR (₹) product pricing

## Technologies

- Python
- FastAPI
- Uvicorn
- HTML
- CSS
- JavaScript
- Web Speech API

## Project Structure

```text
VoiceShoppingAssistant/
│
├── backend/
│   └── main.py
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── data/
├── .gitignore
└── README.md
```

## Approach

I developed a web-based Voice Shopping Assistant that allows users to manage their shopping list using both voice and text commands. The application uses FastAPI for the backend and HTML, CSS, and JavaScript for the frontend. Voice input is handled using the Web Speech API, and recognized commands are displayed to the user before submission to provide visual feedback and allow corrections.

The backend provides APIs for adding, updating, deleting, and retrieving shopping-list items. Items are automatically categorized, and quantities can be specified through commands. The application also provides product search, recommendations, and substitute suggestions. Product data includes categories and prices in INR.

I used REST APIs to connect the frontend and backend and added CORS support for communication between the frontend and backend. Basic validation and error handling are included to handle invalid inputs and failed requests. The project is organized into separate frontend and backend components, with a README containing setup instructions and API documentation.
