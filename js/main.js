// ============================================================
// THE CAR PLAZA — Main JavaScript
// ============================================================

document.addEventListener('DOMContentLoaded', () => {

  // ===== AOS INIT =====
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 700, once: true, offset: 80, easing: 'ease-out-cubic' });
  }

  // ===== NAVBAR SCROLL =====
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ===== HAMBURGER MENU =====
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // ===== ACTIVE NAV LINK (by page) =====
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.remove('active');
    const href = a.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // ===== COUNT-UP ANIMATION =====
  const countEls = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el    = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1800;
      const step   = target / (duration / 16);
      let current  = 0;
      const timer  = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = target.toLocaleString('en-IN');
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current).toLocaleString('en-IN');
        }
      }, 16);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  countEls.forEach(el => countObserver.observe(el));

  // ===== TESTIMONIALS SLIDER =====
  const track  = document.getElementById('testiTrack');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  const dotsContainer = document.getElementById('sliderDots');

  if (track && prevBtn && nextBtn) {
    const cards = track.querySelectorAll('.testi-card');
    let current = 0;
    let autoSlide;

    const getVisible = () => window.innerWidth <= 768 ? 1 : window.innerWidth <= 1100 ? 2 : 3;

    const buildDots = () => {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      const total = Math.ceil(cards.length / getVisible());
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('div');
        dot.className = 'dot' + (i === current ? ' active' : '');
        dot.addEventListener('click', () => go(i));
        dotsContainer.appendChild(dot);
      }
    };

    const go = (idx) => {
      const visible = getVisible();
      const maxIdx  = Math.ceil(cards.length / visible) - 1;
      current = Math.max(0, Math.min(idx, maxIdx));
      const cardW   = cards[0].offsetWidth + 20;
      track.style.transform = `translateX(-${current * visible * cardW}px)`;
      if (dotsContainer) {
        dotsContainer.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
      }
    };

    prevBtn.addEventListener('click', () => { go(current - 1); resetAuto(); });
    nextBtn.addEventListener('click', () => { go(current + 1); resetAuto(); });

    const resetAuto = () => {
      clearInterval(autoSlide);
      autoSlide = setInterval(() => {
        const maxIdx = Math.ceil(cards.length / getVisible()) - 1;
        go(current >= maxIdx ? 0 : current + 1);
      }, 4000);
    };

    window.addEventListener('resize', () => { go(0); buildDots(); });
    buildDots();
    resetAuto();
  }

  // ===== SERVICES TABS (services.html) =====
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceSections = document.querySelectorAll('.service-section');
  if (tabBtns.length && serviceSections.length) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const target = btn.dataset.target;
        if (target === 'all') {
          serviceSections.forEach(s => s.style.display = '');
        } else {
          serviceSections.forEach(s => {
            s.style.display = s.id === target ? '' : 'none';
          });
        }
        if (typeof AOS !== 'undefined') AOS.refreshHard();
      });
    });
  }

  // ===== GALLERY FILTER (gallery.html) =====
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-card');
  if (filterBtns.length && galleryCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        galleryCards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.style.display = show ? '' : 'none';
          card.style.opacity = show ? '' : '0';
        });
      });
    });
  }

  // ===== ENQUIRY FORM (contact.html) =====
  const enquiryForm = document.getElementById('enquiryForm');
  const formSuccess = document.getElementById('formSuccess');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = enquiryForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Sending...';

      const data = {
        name:    enquiryForm.name.value.trim(),
        phone:   enquiryForm.phone.value.trim(),
        email:   enquiryForm.email.value.trim(),
        carModel:enquiryForm.carModel.value.trim(),
        service: enquiryForm.service.value,
        message: enquiryForm.message.value.trim(),
      };

      try {
        const res = await fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          enquiryForm.reset();
          if (formSuccess) { formSuccess.style.display = 'block'; }
          btn.textContent = 'Sent!';
          setTimeout(() => { btn.disabled = false; btn.textContent = 'Send Enquiry'; if(formSuccess) formSuccess.style.display = 'none'; }, 4000);
        } else {
          throw new Error('Server error');
        }
      } catch {
        // Fallback: WhatsApp
        const msg = `Hi Unique Car Accessories, I'm interested in your services.\nName: ${data.name}\nPhone: ${data.phone}\nCar: ${data.carModel}\nService: ${data.service}\nMessage: ${data.message}`;
        window.open(`https://wa.me/916366239811?text=${encodeURIComponent(msg)}`, '_blank');
        btn.disabled = false;
        btn.textContent = 'Send Enquiry';
      }
    });
  }

  // ===== SMOOTH SCROLL for hash links =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
