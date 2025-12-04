// js/validation.js

class FormValidator {
    constructor(formId) {
        this.form = document.getElementById(formId);
        // Error messages
        this.ERROR_REQUIRED = "This field is required.";
        this.ERROR_NUMERIC = "Must be a positive numeric value.";
        this.ERROR_URL = "Must be a valid image path (img/...).";

        if (this.form) {
            // Bind 'this' to refer to the class instance inside validateForm
            this.form.addEventListener('submit', this.validateForm.bind(this));
        }
    }

    // Displays an error message for a specific input field
    showError(inputId, message) {
        // Assuming the error element ID is 'error-INPUTNAME' (e.g., error-name for product-name)
        const errorElement = document.getElementById(`error-${inputId.split('-')[1]}`);
        const inputElement = document.getElementById(inputId);
        if (errorElement) {
            errorElement.textContent = message;
            inputElement.classList.add('input-error');
        }
    }

    // Clears the error message for a specific input field
    clearError(inputId) {
        // Assuming the error element ID is 'error-INPUTNAME'
        const errorElement = document.getElementById(`error-${inputId.split('-')[1]}`);
        const inputElement = document.getElementById(inputId);
        if (errorElement) {
            errorElement.textContent = '';
            inputElement.classList.remove('input-error');
        }
    }

    // Main validation function executed on form submission
    validateForm(event) {
        event.preventDefault(); // Prevent default form submission
        let isValid = true;

        // 1. Validate Name
        const productName = document.getElementById('product-name');
        if (productName.value.trim() === '') {
            this.showError('product-name', this.ERROR_REQUIRED);
            isValid = false;
        } else {
            this.clearError('product-name');
        }

        // 2. Validate Price
        const productPrice = document.getElementById('product-price');
        const priceValue = parseFloat(productPrice.value);
        if (productPrice.value.trim() === '' || isNaN(priceValue) || priceValue <= 0) {
            this.showError('product-price', this.ERROR_NUMERIC);
            isValid = false;
        } else {
            this.clearError('product-price');
        }

        // 3. Validate Stock
        const productStock = document.getElementById('product-stock');
        const stockValue = parseInt(productStock.value);
        if (productStock.value.trim() === '' || isNaN(stockValue) || stockValue < 0 || !Number.isInteger(stockValue)) {
            this.showError('product-stock', "Must be a non-negative integer.");
            isValid = false;
        } else {
            this.clearError('product-stock');
        }

        // 4. Validate Image URL
        const productImageUrl = document.getElementById('product-image-url');
        if (productImageUrl.value.trim() === '' || productImageUrl.value.trim().length < 5) {
            this.showError('product-image-url', this.ERROR_REQUIRED);
            isValid = false;
        } else {
            this.clearError('product-image-url');
        }


        // 5. Validate Description
        const productDescription = document.getElementById('product-description');
        if (productDescription.value.trim().length < 5) {
            this.showError('product-description', "The description must have at least 5 characters.");
            isValid = false;
        } else {
            this.clearError('product-description');
        }

        // If all validations pass, call the function to save/process the product
        if (isValid) {
            saveProduct(); 
        }
    }
}

// Initialization: Wait for the DOM to load and create the FormValidator instance
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('merch-form')) {
        new FormValidator('merch-form');
    }
});