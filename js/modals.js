/* ==========================================================================
   MODALS, VALIDATIONS & CONFETTI ENGINE - SHE CAN FOUNDATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initModalTriggers();
  initContactFormValidation();
  initLightbox();
});

/* ==========================================================================
   MODAL CONTROLLER (DONATION & VOLUNTEER REGISTRATION)
   ========================================================================== */
function initModalTriggers() {
  const donateModal = document.getElementById('donate-modal');
  const volunteerModal = document.getElementById('volunteer-modal');
  
  const openDonateBtns = document.querySelectorAll('.trigger-donate');
  const openVolunteerBtns = document.querySelectorAll('.trigger-volunteer');
  
  const closeBtns = document.querySelectorAll('.modal-close');
  
  // 1. Open Triggers
  openDonateBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (donateModal) {
        donateModal.showModal();
        resetDonationForm();
      }
    });
  });

  openVolunteerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (volunteerModal) {
        volunteerModal.showModal();
        resetVolunteerForm();
      }
    });
  });

  // 2. Close Triggers
  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('dialog');
      if (modal) modal.close();
    });
  });

  // 3. Fallback Light-Dismiss for browsers without native closedby="any"
  const modals = [donateModal, volunteerModal];
  modals.forEach(modal => {
    if (!modal) return;
    
    // Check if the browser supports closedBy attribute declaratively
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      modal.addEventListener('click', (e) => {
        // Clicks on backdrop target the dialog element itself
        if (e.target !== modal) return;
        
        // Check if coordinates fell inside the actual dialog container box
        const rect = modal.getBoundingClientRect();
        const isInDialog = (
          rect.top <= e.clientY &&
          e.clientY <= rect.top + rect.height &&
          rect.left <= e.clientX &&
          e.clientX <= rect.left + rect.width
        );

        if (!isInDialog) {
          modal.close();
        }
      });
    }
  });

  // 4. Modal Specific Submissions
  initModalSubmissions(donateModal, volunteerModal);
}

// Reset Donation Form State
function resetDonationForm() {
  const form = document.getElementById('donation-form');
  if (form) {
    form.reset();
    // Re-check default option
    const defaultRadio = document.getElementById('don-50');
    if (defaultRadio) defaultRadio.checked = true;
    document.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));
  }
}

// Reset Volunteer Form State
function resetVolunteerForm() {
  const form = document.getElementById('volunteer-form');
  if (form) {
    form.reset();
    document.querySelectorAll('.form-group').forEach(group => group.classList.remove('has-error'));
  }
}

// Handle Form Submissions in Dialogs
function initModalSubmissions(donateModal, volunteerModal) {
  const donationForm = document.getElementById('donation-form');
  const volunteerForm = document.getElementById('volunteer-form');

  // Donation Submission
  if (donationForm) {
    donationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const emailInput = document.getElementById('don-email');
      const nameInput = document.getElementById('don-name');
      let isValid = true;

      if (!validateEmail(emailInput.value)) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        isValid = false;
      } else {
        clearFieldError(emailInput);
      }

      if (nameInput.value.trim().length < 2) {
        showFieldError(nameInput, 'Please enter your name.');
        isValid = false;
      } else {
        clearFieldError(nameInput);
      }

      if (isValid) {
        // Fetch selected amount
        const amountRadio = donationForm.querySelector('input[name="donation-amount"]:checked');
        let amount = amountRadio ? amountRadio.value : '0';
        if (amount === 'custom') {
          const customInput = document.getElementById('don-custom-amount');
          amount = customInput ? customInput.value : '0';
        }

        donateModal.close();
        showToast(`Thank you, ${nameInput.value}! Your donation of $${amount} makes a direct impact.`);
      }
    });

    // Custom Amount Input activation helper
    const customRadio = document.getElementById('don-custom');
    const customAmountInput = document.getElementById('don-custom-amount');
    const otherRadios = donationForm.querySelectorAll('input[name="donation-amount"]:not(#don-custom)');

    customAmountInput.addEventListener('focus', () => {
      if (customRadio) customRadio.checked = true;
    });

    otherRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        if (customAmountInput) customAmountInput.value = '';
      });
    });
  }

  // Volunteer Submission
  if (volunteerForm) {
    volunteerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = document.getElementById('vol-name');
      const emailInput = document.getElementById('vol-email');
      const roleSelect = document.getElementById('vol-role');
      let isValid = true;

      if (nameInput.value.trim().length < 2) {
        showFieldError(nameInput, 'Name must be at least 2 characters.');
        isValid = false;
      } else {
        clearFieldError(nameInput);
      }

      if (!validateEmail(emailInput.value)) {
        showFieldError(emailInput, 'Please enter a valid email address.');
        isValid = false;
      } else {
        clearFieldError(emailInput);
      }

      if (roleSelect.value === '') {
        showFieldError(roleSelect, 'Please select an area of interest.');
        isValid = false;
      } else {
        clearFieldError(roleSelect);
      }

      if (isValid) {
        volunteerModal.close();
        triggerConfetti(); // Play confetti animation
        showToast(`Registration Successful! Welcome to the family, ${nameInput.value}!`);
      }
    });
  }
}

/* ==========================================================================
   IMAGE LIGHTBOX CONTROLLER
   ========================================================================== */
function initLightbox() {
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = lightbox ? lightbox.querySelector('.lightbox-img') : null;
  const galleryItems = document.querySelectorAll('.gallery-item');
  const closeBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;

  if (!lightbox || !lightboxImg) return;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img) {
        // Get high resolution image or swap standard image source
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.showModal();
      }
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      lightbox.close();
    });
  }

  // Close lightbox clicking backdrop
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        lightbox.close();
      }
    });
  }
}

/* ==========================================================================
   CONTACT FORM VALIDATION
   ========================================================================== */
function initContactFormValidation() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name');
    const email = document.getElementById('contact-email');
    const message = document.getElementById('contact-message');
    let isValid = true;

    // Name Validation
    if (name.value.trim().length < 2) {
      showFieldError(name, 'Name must be at least 2 characters.');
      isValid = false;
    } else {
      clearFieldError(name);
    }

    // Email Validation
    if (!validateEmail(email.value)) {
      showFieldError(email, 'Please enter a valid email address.');
      isValid = false;
    } else {
      clearFieldError(email);
    }

    // Message Validation
    if (message.value.trim().length < 10) {
      showFieldError(message, 'Message must be at least 10 characters.');
      isValid = false;
    } else {
      clearFieldError(message);
    }

    if (isValid) {
      showToast('Thank you! Your message has been sent successfully.');
      form.reset();
    }
  });

  // Real-time error removal
  const inputs = form.querySelectorAll('.form-input');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.parentElement.classList.contains('has-error')) {
        clearFieldError(input);
      }
    });
  });
}

// Utility Validation Helpers
function validateEmail(email) {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(String(email).toLowerCase());
}

function showFieldError(input, msg) {
  const group = input.parentElement;
  group.classList.add('has-error');
  const errorEl = group.querySelector('.error-message');
  if (errorEl) errorEl.textContent = msg;
}

function clearFieldError(input) {
  const group = input.parentElement;
  group.classList.remove('has-error');
}

// Toast System
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast-notification';
    toast.innerHTML = `<i class="toast-icon" data-lucide="check-circle-2"></i> <span class="toast-text"></span>`;
    document.body.appendChild(toast);
    // Initialize icons for dynamically loaded tags
    if (window.lucide) window.lucide.createIcons();
  }

  toast.querySelector('.toast-text').textContent = message;
  toast.classList.add('show');

  // Slide up and fade out
  setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

/* ==========================================================================
   CONFETTI PARTICLE ENGINE (HIGH PERFORMANCE CANVAS SYSTEMS)
   ========================================================================== */
function triggerConfetti() {
  let canvas = document.getElementById('confetti-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'confetti-canvas';
    document.body.appendChild(canvas);
  }

  const ctx = canvas.getContext('2d');
  let animationId;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas();

  const colors = [
    '#7a26ac', // primary violet
    '#eb6666', // secondary coral
    '#f0ad4e', // yellow
    '#5cb85c', // green
    '#5bc0de', // blue
    '#d9534f'  // red
  ];

  class ConfettiParticle {
    constructor(side) {
      this.canvas = canvas;
      this.x = side === 'left' ? 0 : canvas.width;
      this.y = canvas.height * 0.85; // Shot from near-bottom
      this.size = Math.random() * 8 + 5;
      
      // Angles for shooters (shoot upward towards the center)
      const baseAngle = side === 'left' ? -Math.PI / 4 : -3 * Math.PI / 4;
      const spread = (Math.random() * 24 - 12) * Math.PI / 180;
      this.angle = baseAngle + spread;
      
      // Starting velocities
      const speed = Math.random() * 12 + 10;
      this.vx = Math.cos(this.angle) * speed;
      this.vy = Math.sin(this.angle) * speed;
      
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.opacity = 1;
      this.gravity = 0.25;
      this.friction = 0.98;
      
      // Spin mechanics
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 4 - 2;
    }

    update() {
      this.vx *= this.friction;
      this.vy += this.gravity;
      
      this.x += this.vx;
      this.y += this.vy;
      
      this.rotation += this.rotationSpeed;
      
      // Fade out as it falls past mid screen
      if (this.vy > 2) {
        this.opacity -= 0.015;
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI / 180);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.max(0, this.opacity);
      
      // Draw rectangular paper confetti
      ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
      ctx.restore();
    }
  }

  const particles = [];
  const totalParticles = 120;

  // Add particles from left and right shooters
  for (let i = 0; i < totalParticles / 2; i++) {
    particles.push(new ConfettiParticle('left'));
    particles.push(new ConfettiParticle('right'));
  }

  const runAnimation = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw();

      // Clean up dead particles
      if (p.opacity <= 0 || p.y > canvas.height || p.x < -20 || p.x > canvas.width + 20) {
        particles.splice(i, 1);
      }
    }

    if (particles.length > 0) {
      animationId = requestAnimationFrame(runAnimation);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationId);
      canvas.remove();
    }
  };

  runAnimation();
}
