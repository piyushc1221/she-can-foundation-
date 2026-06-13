/* ==========================================================================
   MAIN UI LOGIC - SHE CAN FOUNDATION
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initThemeToggle();
  initMobileMenu();
  initCustomCursor();
  initScrollIndicator();
  initScrollReveal();
  initCounterAnimations();
  initTestimonialSlider();
  initHeroParticles();
});

/* ==========================================================================
   LOADING SCREEN
   ========================================================================== */
function initLoadingScreen() {
  const loader = document.getElementById('loading-screen');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('fade-out');
    }, 400); // Small delay for visual polish
  });
}

/* ==========================================================================
   THEME TOGGLE (DARK / LIGHT MODE)
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  if (!toggleBtn) return;

  // Function to apply theme
  const applyTheme = (theme, updateStorage = true) => {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      if (metaColorScheme) metaColorScheme.content = 'dark';
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      if (metaColorScheme) metaColorScheme.content = 'light';
    }
    if (updateStorage) {
      localStorage.setItem('color-scheme', theme);
    }
  };

  // Click Handler
  toggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  });

  // Listen for system preference changes (only applies if no override in localStorage)
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('color-scheme')) {
      applyTheme(e.matches ? 'dark' : 'light', false);
    }
  });
}

/* ==========================================================================
   MOBILE MENU (HAMBURGER)
   ========================================================================== */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger-menu');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-link');

  if (!hamburger || !navLinks) return;

  const toggleMenu = () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
  };

  hamburger.addEventListener('click', toggleMenu);

  // Close menu on link click
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('active')) {
        toggleMenu();
      }
    });
  });
}

/* ==========================================================================
   CUSTOM CURSOR
   ========================================================================== */
function initCustomCursor() {
  const dot = document.querySelector('.custom-cursor-dot');
  const ring = document.querySelector('.custom-cursor-ring');
  
  if (!dot || !ring) return;

  // Variables for tracking coordinates
  let mouseX = 0, mouseY = 0; // Actual mouse coordinates
  let ringX = 0, ringY = 0;   // Interpolated ring coordinates

  // Detect coarse pointers (touchscreens) and disable
  if (window.matchMedia('(pointer: coarse)').matches) {
    dot.style.display = 'none';
    ring.style.display = 'none';
    return;
  }

  // Mouse Move Event Listener
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot moves immediately with mouse
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
  });

  // Easing/Lag transition loop for the ring
  const updateRingPos = () => {
    // Easing formula: current_pos += (target_pos - current_pos) * speed
    const ease = 0.15;
    ringX += (mouseX - ringX) * ease;
    ringY += (mouseY - ringY) * ease;
    
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    
    requestAnimationFrame(updateRingPos);
  };
  requestAnimationFrame(updateRingPos);

  // Hover States for Interactive Elements
  const interactives = document.querySelectorAll('a, button, [role="button"], input, select, textarea, .map-pin, .gallery-item');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hovering-interactive');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovering-interactive');
    });
  });
}

/* ==========================================================================
   SCROLL PROGRESS INDICATOR & BACK-TO-TOP BUTTON
   ========================================================================== */
function initScrollIndicator() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    
    // 1. Update Top Progress Bar Width
    if (progressBar && height > 0) {
      const scrolled = (winScroll / height) * 100;
      progressBar.style.width = scrolled + '%';
    }

    // 2. Show/Hide Back-to-Top Button
    if (backToTop) {
      if (winScroll > 400) {
        backToTop.classList.add('show');
      } else {
        backToTop.classList.remove('show');
      }
    }

    // 3. Shrink Navbar
    if (navbar) {
      if (winScroll > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // Back-to-top click event
  if (backToTop) {
    backToTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

/* ==========================================================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          
          // If elements are inside a dashboard, trigger progress bars
          if (entry.target.classList.contains('dashboard-card')) {
            animateDashboardBars(entry.target);
          }
          
          observer.unobserve(entry.target); // Reveal only once
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
  } else {
    // Fallback for older browsers
    elements.forEach(el => el.classList.add('visible'));
  }
}

// Helper to animate dashboard bars
function animateDashboardBars(dashboard) {
  const bars = dashboard.querySelectorAll('.chart-bar-fill');
  bars.forEach(bar => {
    const targetVal = bar.getAttribute('data-width');
    bar.style.width = targetVal;
  });
}

/* ==========================================================================
   STATISTICS COUNTERS (ANIMATED COUNTER UP)
   ========================================================================== */
function initCounterAnimations() {
  const counters = document.querySelectorAll('.stat-number');
  
  if (!counters.length) return;

  const startCounter = (el) => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000; // Animation duration in milliseconds
    const frameRate = 1000 / 60; // 60fps
    const totalFrames = Math.round(duration / frameRate);
    let frame = 0;

    const count = () => {
      frame++;
      // Easing function: easeOutQuad
      const progress = frame / totalFrames;
      const easedProgress = progress * (2 - progress);
      const currentValue = Math.round(easedProgress * target);

      // Format output with commas
      el.textContent = currentValue.toLocaleString() + suffix;

      if (frame < totalFrames) {
        requestAnimationFrame(count);
      } else {
        el.textContent = target.toLocaleString() + suffix;
      }
    };
    
    count();
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startCounter(entry.target);
          observer.unobserve(entry.target); // Run only once
        }
      });
    }, {
      threshold: 0.5
    });

    counters.forEach(counter => observer.observe(counter));
  } else {
    // Fallback
    counters.forEach(counter => {
      counter.textContent = parseInt(counter.getAttribute('data-target'), 10).toLocaleString() + (counter.getAttribute('data-suffix') || '');
    });
  }
}

/* ==========================================================================
   TESTIMONIAL SLIDER (CAROUSEL)
   ========================================================================== */
function initTestimonialSlider() {
  const slider = document.querySelector('.testimonial-slider');
  const slides = document.querySelectorAll('.testimonial-slide');
  const dotsContainer = document.querySelector('.slider-dots');
  
  if (!slider || !slides.length) return;

  let currentSlide = 0;
  let autoSlideInterval;

  // 1. Create Navigation Dots
  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.classList.add('slider-dot');
    dot.setAttribute('aria-label', `Go to testimonial slide ${index + 1}`);
    if (index === 0) dot.classList.add('active');
    
    dot.addEventListener('click', () => {
      goToSlide(index);
      resetAutoSlide();
    });
    
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll('.slider-dot');

  // 2. Go to Slide Function
  const goToSlide = (index) => {
    currentSlide = index;
    slider.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });
  };

  // 3. Auto slide logic
  const startAutoSlide = () => {
    autoSlideInterval = setInterval(() => {
      let nextSlide = currentSlide + 1;
      if (nextSlide >= slides.length) nextSlide = 0;
      goToSlide(nextSlide);
    }, 5500);
  };

  const resetAutoSlide = () => {
    clearInterval(autoSlideInterval);
    startAutoSlide();
  };

  startAutoSlide();

  // Pause on hover
  slider.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
  slider.addEventListener('mouseleave', startAutoSlide);
}

/* ==========================================================================
   HERO CANVAS FLOATING PARTICLES
   ========================================================================== */
function initHeroParticles() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;

  let particles = [];
  const particleCount = 45;

  const resizeCanvas = () => {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  };
  
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.speedY = Math.random() * 0.4 - 0.2;
      this.opacity = Math.random() * 0.5 + 0.1;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Bounce bounds
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      
      // Adapt color based on dark mode attribute
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark' || 
        (!document.documentElement.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
      
      const color = isDark ? '255, 255, 255' : '122, 38, 172';
      ctx.fillStyle = `rgba(${color}, ${this.opacity})`;
      ctx.fill();
    }
  }

  const createParticles = () => {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  };
  createParticles();

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    // Draw lines between close particles
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark' || 
      (!document.documentElement.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const lineColor = isDark ? '255, 255, 255' : '122, 38, 172';

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 100) {
          const alpha = (1 - dist / 100) * 0.15;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${lineColor}, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  };
  animate();

  // Cancel animation frame if canvas is destroyed/removed
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(animationFrameId);
  });
}
