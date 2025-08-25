// frontend/js/ui.js

const recipeListEl = document.getElementById('recipe-list');
const loadingIndicatorEl = document.getElementById('loading-indicator');
const noResultsEl = document.getElementById('no-results');
const recipeModalEl = document.getElementById('recipe-modal');

function showLoading() {
    loadingIndicatorEl.classList.remove('hidden');
    recipeListEl.classList.add('hidden');
    noResultsEl.classList.add('hidden');
}

function hideLoading() {
    loadingIndicatorEl.classList.add('hidden');
    recipeListEl.classList.remove('hidden');
}

function displayRecipes(recipes, containerEl = recipeListEl) {
    hideLoading();
    containerEl.innerHTML = '';
    
    const noResultsMessageEl = {
        'favorite-recipe-list': document.getElementById('no-favorites'),
        'recommendation-list': document.getElementById('no-recommendations'),
        'recipe-list': noResultsEl
    }[containerEl.id];

    if (!Array.isArray(recipes) || recipes.length === 0) {
        if(noResultsMessageEl) noResultsMessageEl.classList.remove('hidden');
        return;
    }
    
    if(noResultsMessageEl) noResultsMessageEl.classList.add('hidden');

    recipes.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.dataset.recipeId = recipe.id;
        card.innerHTML = `
            <img src="${recipe.image || 'https://placehold.co/600x400/16a34a/ffffff?text=Recipe'}" alt="${recipe.title}">
            <div>
                <h3>${recipe.title}</h3>
                <p>Ready in ${recipe.readyInMinutes} mins</p>
            </div>
        `;
        containerEl.appendChild(card);
    });
}

function showRecipeModal(recipe, reviews, isFavorite) {
    document.getElementById('modal-recipe-title').textContent = recipe.title;
    document.getElementById('modal-recipe-image').src = recipe.image;
    document.getElementById('modal-recipe-time').textContent = recipe.readyInMinutes;
    document.getElementById('modal-recipe-servings').textContent = recipe.servings;
    
    const ingredientsList = document.getElementById('modal-recipe-ingredients');
    ingredientsList.innerHTML = '';
    recipe.extendedIngredients.forEach(ing => {
        const li = document.createElement('li');
        li.textContent = ing.original;
        ingredientsList.appendChild(li);
    });

    document.getElementById('modal-recipe-instructions').innerHTML = recipe.instructions;
    
    const ratingReviewSection = document.getElementById('rating-review-section');
    const favoriteBtn = document.getElementById('modal-favorite-btn');

    if (localStorage.getItem('userEmail')) {
        ratingReviewSection.classList.remove('hidden');
        favoriteBtn.classList.remove('hidden');
        updateFavoriteButton(isFavorite);
        displayReviews(reviews);
    } else {
        ratingReviewSection.classList.add('hidden');
        favoriteBtn.classList.add('hidden');
    }

    recipeModalEl.classList.remove('hidden');
}

function updateFavoriteButton(isFavorite) {
    const favoriteBtn = document.getElementById('modal-favorite-btn');
    if (isFavorite) {
        favoriteBtn.textContent = '★ Remove from Favorites';
        favoriteBtn.classList.add('favorited');
    } else {
        favoriteBtn.textContent = '☆ Add to Favorites';
        favoriteBtn.classList.remove('favorited');
    }
}

function displayReviews(reviews) {
    const reviewsSection = document.getElementById('reviews-section');
    reviewsSection.innerHTML = '';
    if (!Array.isArray(reviews) || reviews.length === 0) {
        reviewsSection.innerHTML = '<p>No reviews yet.</p>';
        return;
    }
    reviews.forEach(review => {
        const reviewEl = document.createElement('div');
        reviewEl.className = 'review';
        reviewEl.style.borderTop = "1px solid #eee";
        reviewEl.style.paddingTop = "1rem";
        reviewEl.style.marginTop = "1rem";
        reviewEl.innerHTML = `
            <p><strong>${review.email.split('@')[0]} says:</strong></p>
            <div class="rating-stars-display" style="color: #f59e0b;">
                ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}
            </div>
            <p>${review.review_text || ''}</p>
        `;
        reviewsSection.appendChild(reviewEl);
    });
}

function closeRecipeModal() {
    recipeModalEl.classList.add('hidden');
}

function displayProfileData(profile) {
    const orDefault = (value) => value || 'Not set';
    document.getElementById('user-email-display').textContent = orDefault(profile.email);
    document.getElementById('user-skill-display').textContent = orDefault(profile.skill_level);
    document.getElementById('user-diet-display').textContent = orDefault(profile.dietary_preferences);
    document.getElementById('user-allergies-display').textContent = orDefault(profile.allergies);
    document.getElementById('user-fav-ingredients-display').textContent = orDefault(profile.fav_ingredients);
    document.getElementById('user-avoid-ingredients-display').textContent = orDefault(profile.avoid_ingredients);
}

function showProfileEditForm(profile) {
    document.getElementById('user-profile-view').classList.add('hidden');
    document.getElementById('user-profile-form').classList.remove('hidden');
    
    document.getElementById('skill-level').value = profile.skill_level || 'Beginner';
    document.getElementById('dietary-preferences').value = profile.dietary_preferences || '';
    document.getElementById('allergies').value = profile.allergies || '';
    document.getElementById('fav-ingredients').value = profile.fav_ingredients || '';
    document.getElementById('avoid-ingredients').value = profile.avoid_ingredients || '';
}

function hideProfileEditForm() {
    document.getElementById('user-profile-view').classList.remove('hidden');
    document.getElementById('user-profile-form').classList.add('hidden');
}
