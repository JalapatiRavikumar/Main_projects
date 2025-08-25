// frontend/js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // --- State Variables ---
    let currentRecipeId = null;
    let userFavorites = [];

    // --- Element Selectors ---
    const searchBtn = document.getElementById('search-btn');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.getElementById('mobile-menu');
    const authContainer = document.getElementById('auth-container');
    const mobileAuthContainer = document.getElementById('mobile-auth-container');
    const userNavLinks = document.getElementById('user-nav-links');
    const mobileUserNavLinks = document.getElementById('mobile-user-nav-links');
    const userSections = document.querySelectorAll('#recommendations, #favorites, #profile');
    const modalFavoriteBtn = document.getElementById('modal-favorite-btn');

    // --- Initial Setup ---
    async function initializeApp() {
        const userEmail = localStorage.getItem('userEmail');
        updateAuthUI(userEmail);

        if (userEmail) {
            const userProfile = JSON.parse(localStorage.getItem('userProfile'));
            await handleLoginSuccess(userProfile);
        }
        performSearch();
    }

    // --- UI Setup Functions ---
    function updateAuthUI(isLoggedIn) {
        if (isLoggedIn) {
            authContainer.innerHTML = `<button id="logout-btn" class="btn">Logout</button>`;
            mobileAuthContainer.innerHTML = `<button id="mobile-logout-btn" class="btn">Logout</button>`;
            document.getElementById('logout-btn').addEventListener('click', handleLogout);
            document.getElementById('mobile-logout-btn').addEventListener('click', handleLogout);

            userNavLinks.classList.remove('hidden');
            mobileUserNavLinks.classList.remove('hidden');
            userSections.forEach(section => section.classList.remove('hidden'));
        } else {
            authContainer.innerHTML = `<a href="login.html" class="btn btn--primary">Login</a>`;
            mobileAuthContainer.innerHTML = `<a href="login.html" class="btn btn--primary">Login</a>`;

            userNavLinks.classList.add('hidden');
            mobileUserNavLinks.classList.add('hidden');
            userSections.forEach(section => section.classList.add('hidden'));
        }
    }

    // --- Event Listeners ---
    searchBtn.addEventListener('click', performSearch);
    document.getElementById('search-query').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') performSearch();
    });
    
    document.querySelector('main').addEventListener('click', handleViewRecipeClick);
    
    closeModalBtn.addEventListener('click', closeRecipeModal);
    mobileMenuButton.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    modalFavoriteBtn.addEventListener('click', handleFavoriteClick);

    // --- Handler Functions ---
    async function performSearch() {
        const query = document.getElementById('search-query').value;
        const cuisine = document.getElementById('cuisine-filter').value;
        const mealType = document.getElementById('meal-type-filter').value;
        
        showLoading();
        try {
            const recipes = await searchRecipes({ query, cuisine, type: mealType });
            displayRecipes(recipes);
        } catch (error) {
            console.error("Search failed:", error);
            displayRecipes([]);
        }
    }

    async function handleViewRecipeClick(e) {
        const card = e.target.closest('.recipe-card');
        if (card) {
            currentRecipeId = card.dataset.recipeId;
            try {
                const recipeDetailsArray = await searchRecipes({ ids: currentRecipeId });
                const recipeDetails = recipeDetailsArray[0];
                const reviews = await getReviews(currentRecipeId);
                const isFavorite = userFavorites.includes(currentRecipeId);
                showRecipeModal(recipeDetails, reviews, isFavorite);
            } catch (error) {
                console.error("Failed to open recipe details:", error);
                alert('Could not load recipe details.');
            }
        }
    }

    async function handleLoginSuccess(userProfile) {
        displayProfileData(userProfile);
        userFavorites = await getFavorites(userProfile.email);
        
        // --- IMPROVEMENT: Auto-render personalized sections on login ---
        loadAndShowRecommendations();
        loadAndShowFavorites();
        
        // Add event listeners for navigation and profile editing
        document.getElementById('favorites-nav-link').addEventListener('click', loadAndShowFavorites);
        document.getElementById('mobile-favorites-nav-link').addEventListener('click', loadAndShowFavorites);
        document.getElementById('recommendations-nav-link').addEventListener('click', loadAndShowRecommendations);
        document.getElementById('mobile-recommendations-nav-link').addEventListener('click', loadAndShowRecommendations);
        document.getElementById('edit-profile-btn').addEventListener('click', () => showProfileEditForm(userProfile));
        document.getElementById('user-profile-form').addEventListener('submit', handleProfileUpdate);
    }

    function handleLogout() {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userProfile');
        localStorage.removeItem('userFavorites');
        
        updateAuthUI(false);

        // --- IMPROVEMENT: Clear personalized content from the DOM on logout ---
        document.getElementById('favorite-recipe-list').innerHTML = '';
        document.getElementById('recommendation-list').innerHTML = '';
        document.getElementById('no-favorites').classList.add('hidden');
        document.getElementById('no-recommendations').classList.add('hidden');
    }

    async function handleFavoriteClick() {
        const email = localStorage.getItem('userEmail');
        if (!email) return;

        const isCurrentlyFavorite = userFavorites.includes(currentRecipeId);
        try {
            if (isCurrentlyFavorite) {
                await removeFavorite(email, currentRecipeId);
                userFavorites = userFavorites.filter(id => id !== currentRecipeId);
            } else {
                await addFavorite(email, currentRecipeId);
                userFavorites.push(currentRecipeId);
            }
            localStorage.setItem('userFavorites', JSON.stringify(userFavorites));
            updateFavoriteButton(!isCurrentlyFavorite);
            // --- IMPROVEMENT: Refresh the favorites list after a change ---
            loadAndShowFavorites();
        } catch (error) {
            console.error('Failed to update favorites:', error);
            alert('Could not update favorites.');
        }
    }
    
    async function handleProfileUpdate(e) {
        e.preventDefault();
        const profileData = {
            email: localStorage.getItem('userEmail'),
            skill_level: document.getElementById('skill-level').value,
            dietary_preferences: document.getElementById('dietary-preferences').value,
            allergies: document.getElementById('allergies').value,
            fav_ingredients: document.getElementById('fav-ingredients').value,
            avoid_ingredients: document.getElementById('avoid-ingredients').value,
        };
        try {
            const result = await updateProfile(profileData);
            localStorage.setItem('userProfile', JSON.stringify(result.user));
            displayProfileData(result.user);
            hideProfileEditForm();
            loadAndShowRecommendations();
        } catch (error) {
            console.error('Profile update failed:', error);
            alert('Failed to update profile.');
        }
    }

    async function loadAndShowFavorites() {
        const container = document.getElementById('favorite-recipe-list');
        if (!userFavorites || userFavorites.length === 0) {
            displayRecipes([], container);
            return;
        }
        try {
            const favoriteRecipes = await searchRecipes({ ids: userFavorites.join(',') });
            displayRecipes(favoriteRecipes, container);
        } catch (error) {
            console.error('Could not load favorite recipes:', error);
            displayRecipes([], container);
        }
    }

    async function loadAndShowRecommendations() {
        const email = localStorage.getItem('userEmail');
        if (!email) return;

        const container = document.getElementById('recommendation-list');
        try {
            const recommendedRecipes = await getRecommendations(email);
            displayRecipes(recommendedRecipes, container);
        } catch (error) {
            console.error('Could not load recommendations:', error);
            displayRecipes([], container);
        }
    }

    document.getElementById('custom-recipes-nav-link').addEventListener('click', async (e) => {
        e.preventDefault();
        // Hide all main sections
        document.querySelectorAll('main > section').forEach(section => section.classList.add('hidden'));
        // Show custom recipes section
        document.getElementById('custom-recipes-section').classList.remove('hidden');
        // Fetch and display custom recipes
        showLoadingCustomRecipes();
        try {
            const recipes = await getCustomRecipes();
            displayRecipes(recipes, document.getElementById('custom-recipe-list'));
        } catch (error) {
            console.error('Failed to load custom recipes:', error);
            displayRecipes([], document.getElementById('custom-recipe-list'));
        }
    });

    function showLoadingCustomRecipes() {
        const container = document.getElementById('custom-recipe-list');
        container.innerHTML = '<div class="spinner"></div><p>Loading custom recipes...</p>';
        document.getElementById('no-custom-recipes').classList.add('hidden');
    }

    document.getElementById('custom-recipe-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('custom-title').value.trim();
        const description = document.getElementById('custom-description').value.trim();
        const ingredients = document.getElementById('custom-ingredients').value.trim();
        const image_url = document.getElementById('custom-image-url').value.trim();
        const messageEl = document.getElementById('custom-recipe-form-message');
        messageEl.style.display = 'none';
        try {
            await addCustomRecipe({ title, description, ingredients, image_url });
            messageEl.textContent = 'Recipe added successfully!';
            messageEl.style.display = 'block';
            // Clear form
            document.getElementById('custom-title').value = '';
            document.getElementById('custom-description').value = '';
            document.getElementById('custom-ingredients').value = '';
            document.getElementById('custom-image-url').value = '';
            // Refresh custom recipe list
            const recipes = await getCustomRecipes();
            displayRecipes(recipes, document.getElementById('custom-recipe-list'));
        } catch (error) {
            messageEl.textContent = 'Failed to add recipe.';
            messageEl.style.color = 'red';
            messageEl.style.display = 'block';
        }
    });

    initializeApp();
});
