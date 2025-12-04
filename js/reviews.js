// js/reviews.js

// Array that stores reviews only during the current session (in memory)
const reviewsArray = []; 

// Global variable to store the rating from 1 to 5
let currentRating = 0;


// ===========================================
// 1. DISPLAY LOGIC (Show Reviews)
// ===========================================

// Function to load and display all reviews in the container
function displayReviews() {
    // We use the current session's array
    const reviews = reviewsArray; 
    const reviewsListContainer = document.getElementById('reviews-list');
    
    if (!reviewsListContainer) return;

    reviewsListContainer.innerHTML = ''; // Clear previous content

    if (reviews.length === 0) {
        reviewsListContainer.innerHTML = '<p class="no-reviews-message">Be the first to leave a comment.</p>';
        return;
    }

    // Loop through each review and add it to the page
    reviews.forEach(review => {
        const reviewCard = document.createElement('div');
        reviewCard.className = 'review-card';
        
        const ratingHtml = generateStarsHtml(review.rating);

        reviewCard.innerHTML = `
            <div class="review-card-header">
                <span class="review-author">${review.author}</span>
                <span class="review-timestamp">${review.timestamp}</span>
            </div>
            ${ratingHtml}
            <p class="review-text">${review.text}</p>
        `;
        reviewsListContainer.appendChild(reviewCard);
    });
}

// Generates the HTML for the stars (filled or empty)
function generateStarsHtml(rating) {
    let html = '<div class="rating-display">';
    for (let i = 1; i <= 5; i++) {
        // 'fas' (solid/filled) or 'far' (regular/empty)
        const starClass = (i <= rating) ? 'fas' : 'far'; 
        html += `<i class="${starClass} fa-star star-icon filled"></i>`;
    }
    html += '</div>';
    return html;
}


// ===========================================
// 2. FORM LOGIC (Add Review)
// ===========================================

// Function executed upon form submission
function handleReviewSubmission(event) {
    event.preventDefault(); // Prevents the page from reloading

    const authorInput = document.getElementById('review-author');
    const textInput = document.getElementById('review-text');
    
    // 1. Validate that a rating has been selected
    if (currentRating === 0) {
        alert('Please select a rating (stars) before publishing.');
        return;
    }

    // 2. Create the new review object
    const newReview = {
        author: authorInput.value.trim() || 'Anonymous', // If no name is provided, use 'Anonymous'
        text: textInput.value.trim(),
        rating: currentRating,
        timestamp: new Date().toLocaleDateString('en-US')
    };

    if (newReview.text.length < 5) {
        alert('The comment must have at least 5 characters.');
        return;
    }

    // 3. Save the new review to the session array
    reviewsArray.unshift(newReview); // Adds the new review to the beginning
    
    // 4. Clear the interface and reload the list
    document.getElementById('review-form').reset();
    currentRating = 0; 
    resetStarsDisplay();
    displayReviews(); 
}


// ===========================================
// 3. STAR LOGIC (Rating)
// ===========================================

// Function executed when a star is clicked
function handleStarClick(event) {
    const clickedStar = event.target.closest('.star-icon');
    if (!clickedStar) return;

    // Get the rating value (1 to 5) from the 'data-rating' attribute
    const rating = parseInt(clickedStar.dataset.rating);
    currentRating = rating; // Update the global variable

    const starIcons = document.querySelectorAll('.rating-stars .star-icon');

    // Fill the stars up to the clicked value
    starIcons.forEach(star => {
        const starRating = parseInt(star.dataset.rating);
        if (starRating <= rating) {
            star.classList.remove('far'); 
            star.classList.add('fas', 'filled'); 
        } else {
            star.classList.remove('fas', 'filled');
            star.classList.add('far'); 
        }
    });
}

// Function to visually reset the stars
function resetStarsDisplay() {
    document.querySelectorAll('.rating-stars .star-icon').forEach(star => {
        star.classList.remove('fas', 'filled');
        star.classList.add('far');
    });
}


// ===========================================
// 4. INITIALIZATION (On page load)
// ===========================================

// Waits for the entire HTML content to be loaded
document.addEventListener('DOMContentLoaded', () => {
    // 1. Display initial reviews (will be zero, but clears the container)
    displayReviews();

    // 2. Add the Event Listener to the form (when the Submit button is pressed)
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', handleReviewSubmission);
    }

    // 3. Add the Event Listener for star rating (when clicked)
    const ratingContainer = document.getElementById('review-rating');
    if (ratingContainer) {
        ratingContainer.addEventListener('click', handleStarClick);
    }
});