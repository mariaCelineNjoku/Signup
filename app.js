document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('signup-form');
    const nameInput = document.getElementById('full-name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const termsInput = document.getElementById('terms');
    
    const nameGroup = document.getElementById('name-group');
    const emailGroup = document.getElementById('email-group');
    const passwordGroup = document.getElementById('password-group');
    const confirmPasswordGroup = document.getElementById('confirm-password-group');
    const termsGroup = document.getElementById('terms-group');

    const passwordToggle = document.getElementById('password-toggle');
    const eyeIconShow = document.querySelector('.eye-icon-show');
    const eyeIconHide = document.querySelector('.eye-icon-hide');

    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    const requirementItems = {
        length: document.querySelector('[data-requirement="length"]'),
        uppercase: document.querySelector('[data-requirement="uppercase"]'),
        number: document.querySelector('[data-requirement="number"]'),
        special: document.querySelector('[data-requirement="special"]')
    };

    const submitBtn = document.getElementById('submit-btn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    
    const successScreen = document.getElementById('success-screen');
    const continueBtn = document.getElementById('continue-btn');

    // Validation Status
    let isNameValid = false;
    let isEmailValid = false;
    let isPasswordValid = false;
    let isConfirmPasswordValid = false;
    let isTermsValid = false;

    // Helper: Show error on input group
    const showError = (group, inputElement) => {
        group.classList.add('has-error');
        // Add shake animation
        group.classList.remove('shake');
        void group.offsetWidth; // Trigger reflow to restart animation
        group.classList.add('shake');
        
        // Remove shake class after animation ends so it can shake again later
        setTimeout(() => {
            group.classList.remove('shake');
        }, 350);
    };

    // Helper: Clear error on input group
    const clearError = (group) => {
        group.classList.remove('has-error');
    };

    // 1. Name Validation
    const validateName = () => {
        const value = nameInput.value.trim();
        if (value.length < 2) {
            isNameValid = false;
            return false;
        }
        isNameValid = true;
        clearError(nameGroup);
        return true;
    };

    nameInput.addEventListener('input', () => {
        if (nameGroup.classList.contains('has-error')) {
            validateName();
        }
    });
    nameInput.addEventListener('blur', validateName);

    // 2. Email Validation
    const validateEmail = () => {
        const value = emailInput.value.trim();
        // Modern email regex
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(value)) {
            isEmailValid = false;
            return false;
        }
        isEmailValid = true;
        clearError(emailGroup);
        return true;
    };

    emailInput.addEventListener('input', () => {
        if (emailGroup.classList.contains('has-error')) {
            validateEmail();
        }
    });
    emailInput.addEventListener('blur', validateEmail);

    // 3. Password Strength Checker & Validation
    const checkPasswordStrength = () => {
        const value = passwordInput.value;
        
        // Checklist requirements
        const requirements = {
            length: value.length >= 8,
            uppercase: /[A-Z]/.test(value),
            number: /[0-9]/.test(value),
            special: /[^A-Za-z0-9]/.test(value)
        };

        let passedCount = 0;

        // Update UI checklist items
        for (const req in requirements) {
            const isMet = requirements[req];
            if (isMet) {
                requirementItems[req].classList.add('valid');
                passedCount++;
            } else {
                requirementItems[req].classList.remove('valid');
            }
        }

        // Calculate Strength percentage & theme details
        let strengthPercent = 0;
        let strengthLabel = 'Weak';
        let barColor = 'var(--error)';

        if (value.length > 0) {
            if (passedCount <= 1) {
                strengthPercent = 25;
                strengthLabel = 'Weak';
                barColor = 'var(--error)';
            } else if (passedCount === 2) {
                strengthPercent = 50;
                strengthLabel = 'Fair';
                barColor = 'var(--warning)';
            } else if (passedCount === 3) {
                strengthPercent = 75;
                strengthLabel = 'Good';
                barColor = 'linear-gradient(to right, #6366f1, #818cf8)';
            } else if (passedCount === 4) {
                strengthPercent = 100;
                strengthLabel = 'Strong';
                barColor = 'var(--success)';
            }
        }

        // Update Strength Bar & Labels
        strengthBar.style.width = `${strengthPercent}%`;
        strengthBar.style.background = barColor;
        
        if (value.length > 0) {
            strengthText.textContent = `Password Strength: ${strengthLabel}`;
            strengthText.style.color = passedCount === 4 ? 'var(--success)' : passedCount === 3 ? 'var(--primary)' : passedCount === 2 ? 'var(--warning)' : 'var(--error)';
        } else {
            strengthText.textContent = 'Password Strength';
            strengthText.style.color = 'var(--text-muted)';
        }

        // Password is valid only if all 4 conditions are met
        isPasswordValid = passedCount === 4;
        
        if (isPasswordValid) {
            clearError(passwordGroup);
        }
        
        // Re-validate confirm password if it already has text
        if (confirmPasswordInput.value.length > 0) {
            validateConfirmPassword();
        }

        return isPasswordValid;
    };

    passwordInput.addEventListener('input', checkPasswordStrength);
    passwordInput.addEventListener('blur', () => {
        const value = passwordInput.value;
        if (value.length > 0 && !isPasswordValid) {
            showError(passwordGroup, passwordInput);
        }
    });

    // 4. Confirm Password Validation
    const validateConfirmPassword = () => {
        const originalVal = passwordInput.value;
        const confirmVal = confirmPasswordInput.value;

        if (confirmVal === '' || originalVal !== confirmVal) {
            isConfirmPasswordValid = false;
            return false;
        }
        isConfirmPasswordValid = true;
        clearError(confirmPasswordGroup);
        return true;
    };

    confirmPasswordInput.addEventListener('input', () => {
        if (confirmPasswordGroup.classList.contains('has-error')) {
            validateConfirmPassword();
        }
    });
    confirmPasswordInput.addEventListener('blur', validateConfirmPassword);

    // 5. Terms Checkbox Validation
    const validateTerms = () => {
        isTermsValid = termsInput.checked;
        if (isTermsValid) {
            clearError(termsGroup);
        }
        return isTermsValid;
    };

    termsInput.addEventListener('change', validateTerms);

    // 6. Toggle Password Visibility
    passwordToggle.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Also toggle the type of confirm password to keep it synchronized if user desires,
        // but here we just toggle the main password field or both.
        // Let's just toggle the main password field as requested.
        
        if (type === 'text') {
            eyeIconShow.classList.add('hidden');
            eyeIconHide.classList.remove('hidden');
        } else {
            eyeIconShow.classList.remove('hidden');
            eyeIconHide.classList.add('hidden');
        }
    });

    // 7. Form Submission Handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Run all validations once
        const nameRes = validateName();
        const emailRes = validateEmail();
        const passwordRes = checkPasswordStrength();
        const confirmRes = validateConfirmPassword();
        const termsRes = validateTerms();

        // If any field fails, trigger UI error states
        if (!nameRes) showError(nameGroup, nameInput);
        if (!emailRes) showError(emailGroup, emailInput);
        if (!passwordRes) showError(passwordGroup, passwordInput);
        if (!confirmRes) showError(confirmPasswordGroup, confirmPasswordInput);
        if (!termsRes) showError(termsGroup, termsInput);

        // Find and focus the first invalid element
        if (!nameRes) {
            nameInput.focus();
        } else if (!emailRes) {
            emailInput.focus();
        } else if (!passwordRes) {
            passwordInput.focus();
        } else if (!confirmRes) {
            confirmPasswordInput.focus();
        } else if (!termsRes) {
            termsInput.focus();
        }

        // If everything is valid, proceed with submission
        if (nameRes && emailRes && passwordRes && confirmRes && termsRes) {
            simulateSubmit();
        }
    });

    // 8. Submit Simulation (Loading & Success Overlay)
    const simulateSubmit = () => {
        // Set loading states
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');

        // Simulate 1.5 seconds server latency
        setTimeout(() => {
            // Success transition
            successScreen.classList.add('active');
            
            // Re-enable and reset button states
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
        }, 1500);
    };

    // 9. Continue Button action on success screen
    continueBtn.addEventListener('click', () => {
        // Reset the form
        form.reset();
        isNameValid = false;
        isEmailValid = false;
        isPasswordValid = false;
        isConfirmPasswordValid = false;
        isTermsValid = false;
        
        // Reset strength meter UI
        strengthBar.style.width = '0%';
        strengthText.textContent = 'Password Strength';
        strengthText.style.color = 'var(--text-muted)';
        for (const req in requirementItems) {
            requirementItems[req].classList.remove('valid');
        }

        // Hide success screen
        successScreen.classList.remove('active');
    });
});
