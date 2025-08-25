# Recipe Management System

This is a full-stack web application designed to help users discover new recipes and plan meals efficiently. It suggests personalized recipes based on dietary preferences, allergies, and ingredient availability.

---

## Features

- **User Profile Creation**: Users can register and specify their dietary preferences, allergies, cooking skill level, and ingredient preferences.
- **Recipe Database Integration**: Fetches a wide range of recipes from the Spoonacular API, complete with detailed information.
- **Search and Filtering**: Allows users to search for recipes by keywords, cuisine, and meal type.
- **Personalized Recommendations**: Logged-in users receive recipe suggestions tailored to their profile.
- **Favorites List**: Users can save their favorite recipes for easy access.
- **Recipe Ratings and Reviews**: Users can rate and review recipes they have tried.
- **Performance Caching**: A simple in-memory cache on the backend reduces redundant API calls to Spoonacular, improving performance.

---

## Tech Stack

- **Frontend**:
  - HTML5
  - CSS3 (Plain CSS, no frameworks)
  - JavaScript (ES6+)
- **Backend**:
  - Node.js
  - Express.js
  - MySQL2
- **Database**:
  - MySQL
- **External API**:
  - [Spoonacular Food and Recipe API](https://spoonacular.com/food-api)

---

## Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (which includes npm)
- [MySQL](https://www.mysql.com/downloads/)
- A code editor like [Visual Studio Code](https://code.visualstudio.com/)
- The **Live Server** extension for VS Code is highly recommended for running the frontend.

---

## Setup and Installation

Follow these steps to get the project up and running on your local machine.

### 1. Clone the Repository

(If this project were on Git, you would clone it. For now, just ensure you have the project folder.)

```bash
# Example:
# git clone [https://github.com/your-username/recipe-management-system.git](https://github.com/your-username/recipe-management-system.git)
# cd recipe-management-system

2. Backend Setup
Navigate to the backend directory:

cd backend

Install dependencies:

npm install

Create the environment file:

Create a new file named .env in the backend directory.

Copy the content from the .env.example (or add the following) and fill in your details.

# Database Credentials
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=recipe_db

# Spoonacular API Key
SPOONACULAR_API_KEY=your_spoonacular_api_key_here

Note: You can get a free API key from the Spoonacular website.

Start the backend server:

node server.js

The server will start and automatically create the database (recipe_db) and the necessary tables if they don't exist. You should see a message confirming that the server is running on http://localhost:5000.

3. Frontend Setup
Open the project in VS Code.

Make sure you have the Live Server extension installed.

Right-click on the frontend/index.html file in the VS Code explorer.

Select "Open with Live Server".

This will open the application in your default web browser.

Database Schema
The backend server automatically creates the following tables in the recipe_db database.

users table:

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    skill_level VARCHAR(50) DEFAULT 'Beginner',
    dietary_preferences TEXT,
    allergies TEXT,
    fav_ingredients TEXT,
    avoid_ingredients TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

reviews table:

CREATE TABLE IF NOT EXISTS reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id VARCHAR(255) NOT NULL,
    user_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

favorites table:

CREATE TABLE IF NOT EXISTS favorites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recipe_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_favorite (user_id, recipe_id)
);

Project Structure
recipe-management-system/
├── backend/
│   ├── config/
│   │   └── database.js       # Sets up MySQL connection pool
│   ├── controllers/          # Contains the business logic for each route
│   │   ├── favoriteController.js
│   │   ├── recipeController.js
│   │   └── userController.js
│   ├── routes/               # Defines the API endpoints
│   │   ├── favorites.js
│   │   ├── recipes.js
│   │   └── users.js
│   ├── .env                  # Stores secret keys and credentials (you must create this)
│   ├── package.json
│   └── server.js             # Main backend entry point, starts the server
│
└── frontend/
    ├── css/
    │   ├── login.css
    │   └── styles.css        # Main stylesheet
    ├── js/
    │   ├── api.js            # Handles all fetch calls to the backend
    │   ├── login.js          # Logic for the login page
    │   ├── main.js           # Main application logic and event handling
    │   └── ui.js             # Functions for DOM manipulation
    ├── index.html            # The main application page
    └── login.html            # The dedicated login page
