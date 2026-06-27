/* ==========================================
   DR. ADNAN AESTHETICS - INTERACTION LOGIC
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. Navigation Scroll Effect & Shrinkage
    // ==========================================
    const navbar = document.getElementById('navbar');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Run once on startup in case page loaded scrolled down

    // ==========================================
    // 2. Mobile Menu Toggle
    // ==========================================
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
        });

        // Close menu on click of links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('open');
                navMenu.classList.remove('open');
                
                // Update active class
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    // ==========================================
    // 3. Procedure Filters
    // ==========================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const procedureCards = document.querySelectorAll('.procedure-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Set active class on filter button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            procedureCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                // Add fade out animation first, then hide/show
                card.style.opacity = '0';
                card.style.transform = 'translateY(10px)';

                setTimeout(() => {
                    if (filterValue === 'all' || category === filterValue) {
                        card.classList.remove('hidden');
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        }, 50);
                    } else {
                        card.classList.add('hidden');
                    }
                }, 300);
            });
        });
    });

    // ==========================================
    // 4. Before & After Slider Interactivity
    // ==========================================
    const slider = document.getElementById('baSlider');
    const beforeImg = document.getElementById('beforeImg');
    const handle = document.getElementById('baHandle');

    if (slider && beforeImg && handle) {
        let isResizing = false;

        const moveSlider = (clientX) => {
            const rect = slider.getBoundingClientRect();
            // Get position relative to the slider element
            const x = clientX - rect.left;
            // Bound position within the slider width
            const width = rect.width;
            let percentage = (x / width) * 100;

            if (percentage < 0) percentage = 0;
            if (percentage > 100) percentage = 100;

            // Apply style modifications
            beforeImg.style.width = `${percentage}%`;
            handle.style.left = `${percentage}%`;
        };

        // Desktop Events (Mouse)
        handle.addEventListener('mousedown', (e) => {
            isResizing = true;
            e.preventDefault();
        });

        window.addEventListener('mouseup', () => {
            isResizing = false;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isResizing) return;
            moveSlider(e.clientX);
        });

        // Mobile Events (Touch)
        handle.addEventListener('touchstart', (e) => {
            isResizing = true;
        });

        window.addEventListener('touchend', () => {
            isResizing = false;
        });

        window.addEventListener('touchmove', (e) => {
            if (!isResizing) return;
            // touchmove clientX is inside targetTouches[0]
            moveSlider(e.targetTouches[0].clientX);
        });

        // Enable clicking anywhere on slider to snap it
        slider.addEventListener('click', (e) => {
            // Prevent snap if clicking the actual handle knob
            if (e.target.closest('#baHandle')) return;
            moveSlider(e.clientX);
        });
    }

    // ==========================================
    // 5. Scroll Reveal Engine (IntersectionObserver)
    // ==========================================
    const revealElements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right');
    
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-visible');
                    // Stop observing once animated
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        // Fallback for very old browsers
        revealElements.forEach(el => el.classList.add('reveal-visible'));
    }

    // ==========================================
    // 6. Testimonial Carousel Autoplay & Clicking
    // ==========================================
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.carousel-dots .dot');
    let currentIndex = 0;
    let carouselInterval;

    const showTestimonial = (index) => {
        testimonialCards.forEach(card => card.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));

        testimonialCards[index].classList.add('active');
        dots[index].classList.add('active');
        currentIndex = index;
    };

    const startCarousel = () => {
        carouselInterval = setInterval(() => {
            let nextIndex = (currentIndex + 1) % testimonialCards.length;
            showTestimonial(nextIndex);
        }, 6000);
    };

    const stopCarousel = () => {
        clearInterval(carouselInterval);
    };

    if (testimonialCards.length > 0) {
        startCarousel();

        dots.forEach(dot => {
            dot.addEventListener('click', () => {
                const index = parseInt(dot.getAttribute('data-index'));
                stopCarousel();
                showTestimonial(index);
                startCarousel(); // Restart interval
            });
        });
    }

    // ==========================================
    // 7. Multi-step Consultation Booking Form
    // ==========================================
    const bookingForm = document.getElementById('consultationForm');
    const formSteps = document.querySelectorAll('.form-step-content');
    const progressSteps = document.querySelectorAll('.progress-step');
    const nextButtons = document.querySelectorAll('.next-step-btn');
    const prevButtons = document.querySelectorAll('.prev-step-btn');
    const successScreen = document.getElementById('bookingSuccessScreen');
    const restartBtn = document.querySelector('.restart-booking-btn');

    // Procedure Category radio changes dropdown options dynamically
    const procedureRadios = document.querySelectorAll('input[name="procedureType"]');
    const treatmentDropdown = document.getElementById('treatmentDropdown');

    const treatmentOptions = {
        Facial: [
            { value: 'Rhinoplasty (Nose Reshaping)', label: 'Rhinoplasty (Nose Reshaping)' },
            { value: 'Blepharoplasty (Eyelids)', label: 'Blepharoplasty (Eyelids)' },
            { value: 'Facelift', label: 'Facelift' }
        ],
        Body: [
            { value: 'Liposuction & Contouring', label: 'Liposuction & Contouring' },
            { value: 'Abdominoplasty (Tummy Tuck)', label: 'Abdominoplasty (Tummy Tuck)' },
            { value: 'Breast Augmentation/Aesthetics', label: 'Breast Augmentation/Aesthetics' }
        ],
        Laser: [
            { value: 'Laser Skin Resurfacing', label: 'Laser Skin Resurfacing' },
            { value: 'Acne Scar Revision', label: 'Acne Scar Revision' },
            { value: 'Tattoo/Pigmentation Removal', label: 'Tattoo/Pigmentation Removal' }
        ],
        Injectables: [
            { value: 'Botox & Dynamic Wrinkles', label: 'Botox & Dynamic Wrinkles' },
            { value: 'Dermal Fillers (Lips/Cheeks)', label: 'Dermal Fillers (Lips/Cheeks)' },
            { value: 'Skin Booster Injectables', label: 'Skin Booster Injectables' }
        ]
    };

    procedureRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            const category = radio.value;
            const options = treatmentOptions[category] || [];
            
            // Clear current options
            treatmentDropdown.innerHTML = '';
            
            // Append new options
            options.forEach(opt => {
                const optionEl = document.createElement('option');
                optionEl.value = opt.value;
                optionEl.textContent = opt.label;
                treatmentDropdown.appendChild(optionEl);
            });
        });
    });

    // Handle Quick Book Consultation Links (from Procedure Cards)
    const openBookingBtns = document.querySelectorAll('.open-booking');
    openBookingBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const requestedTreatment = btn.getAttribute('data-treatment');
            
            if (requestedTreatment) {
                // Find matching radio and dropdown
                let matched = false;
                for (const category in treatmentOptions) {
                    const match = treatmentOptions[category].find(opt => opt.value.includes(requestedTreatment) || requestedTreatment.includes(opt.value));
                    if (match) {
                        // Check matching radio
                        const radioInput = document.querySelector(`input[name="procedureType"][value="${category}"]`);
                        if (radioInput) {
                            radioInput.checked = true;
                            radioInput.dispatchEvent(new Event('change')); // Trigger dropdown rebuild
                            treatmentDropdown.value = match.value;
                            matched = true;
                            break;
                        }
                    }
                }
                
                // Fallback dropdown selection
                if (!matched) {
                    // Try setting it directly if exists
                    treatmentDropdown.value = requestedTreatment;
                }
            }
        });
    });

    // Step Switching Logic
    const switchStep = (fromStep, toStep) => {
        // Validate fields before proceeding
        if (toStep > fromStep) {
            const currentFields = formSteps[fromStep - 1].querySelectorAll('[required]');
            let isValid = true;
            currentFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('error');
                    isValid = false;
                } else {
                    field.classList.remove('error');
                }
            });
            if (!isValid) {
                alert('Please fill out all required fields before proceeding.');
                return;
            }
        }

        // Toggle active panels
        formSteps.forEach(panel => panel.classList.remove('active'));
        document.getElementById(`step${toStep}Content`).classList.add('active');

        // Update progress bar
        progressSteps.forEach((step, idx) => {
            step.classList.remove('active', 'completed');
            if (idx + 1 < toStep) {
                step.classList.add('completed');
            } else if (idx + 1 === toStep) {
                step.classList.add('active');
            }
        });
    };

    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextStep = parseInt(btn.getAttribute('data-next'));
            const currentStep = nextStep - 1;
            switchStep(currentStep, nextStep);
        });
    });

    prevButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const prevStep = parseInt(btn.getAttribute('data-prev'));
            const currentStep = prevStep + 1;
            switchStep(currentStep, prevStep);
        });
    });

    // Default booking date to tomorrow
    const bookingDateInput = document.getElementById('bookingDate');
    if (bookingDateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');
        bookingDateInput.min = `${yyyy}-${mm}-${dd}`;
        bookingDateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    // Submit consultation request
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Perform final validation on Step 3
            const nameInput = document.getElementById('userName');
            const phoneInput = document.getElementById('userPhone');

            if (!nameInput.value.trim() || !phoneInput.value.trim()) {
                alert('Please provide your name and phone number so we can reach you.');
                return;
            }

            // Simulate form submission
            const submitBtn = bookingForm.querySelector('.submit-booking-btn');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Processing...</span> <i class="fa-solid fa-spinner fa-spin"></i>';

            setTimeout(() => {
                // Hide Form elements
                bookingForm.style.display = 'none';
                
                // Update final progress step as completed
                progressSteps.forEach(step => {
                    step.classList.remove('active');
                    step.classList.add('completed');
                });

                // Show Success Screen
                successScreen.classList.add('active');
                
                // Reset Button status
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
            }, 1800);
        });

        // Restart flow
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                // Reset form inputs
                bookingForm.reset();
                
                // Re-select tomorrow
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                bookingDateInput.value = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

                // Re-show form and hide success screen
                bookingForm.style.display = 'block';
                successScreen.classList.remove('active');

                // Return to step 1
                switchStep(3, 1);
            });
        }
    }

});
