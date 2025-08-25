// frontend/js/api.js

const API_URL = 'http://localhost:5000/api';

async function loginOrRegister(email) {
    const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error('Login request failed.');
    return response.json();
}

async function updateProfile(profileData) {
    const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
    });
    if (!response.ok) throw new Error('Failed to update profile.');
    return response.json();
}

async function searchRecipes(params) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_URL}/recipes/search?${query}`);
    if (!response.ok) throw new Error('Failed to search recipes.');
    return response.json();
}

async function getReviews(recipeId) {
    const response = await fetch(`${API_URL}/recipes/${recipeId}/reviews`);
    if (!response.ok) throw new Error('Failed to get reviews.');
    return response.json();
}

async function addReview(reviewData) {
    const response = await fetch(`${API_URL}/recipes/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData),
    });
    if (!response.ok) throw new Error('Failed to add review.');
    return response.json();
}

async function getFavorites(email) {
    const response = await fetch(`${API_URL}/favorites/${email}`);
    if (!response.ok) throw new Error('Failed to get favorites.');
    return response.json();
}

async function addFavorite(email, recipeId) {
    const response = await fetch(`${API_URL}/favorites/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, recipeId }),
    });
    if (!response.ok) throw new Error('Failed to add favorite.');
    return response.json();
}

async function removeFavorite(email, recipeId) {
    const response = await fetch(`${API_URL}/favorites/remove`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, recipeId }),
    });
    if (!response.ok) throw new Error('Failed to remove favorite.');
    return response.json();
}

async function getRecommendations(email) {
    const response = await fetch(`${API_URL}/recipes/recommendations/${email}`);
    if (!response.ok) throw new Error('Failed to get recommendations.');
    return response.json();
}

// Fetch custom recipes from backend
async function getCustomRecipes() {
    const response = await fetch(`${API_URL}/recipes/custom`);
    if (!response.ok) throw new Error('Failed to get custom recipes.');
    return response.json();
}

// Add a new custom recipe to backend
async function addCustomRecipe(recipe) {
    const response = await fetch(`${API_URL}/recipes/custom`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipe)
    });
    if (!response.ok) throw new Error('Failed to add custom recipe.');
    return response.json();
}
