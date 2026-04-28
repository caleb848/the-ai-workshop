/* ============================================================
   THE AI WORKSHOP — main.js
   Requires: GSAP 3 + ScrollTrigger (loaded via CDN in HTML)
   ============================================================ */

(function () {
  'use strict';

  /* ─── GSAP SETUP ─────────────────────────────────────── */
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  /* ─── PAGE DETECTION ─────────────────────────────────── */
  const PAGE = {
    isHome:    document.body.dataset.page === 'home',
    isBuilder: document.body.dataset.page === 'builder',
    isLearn:   document.body.dataset.page === 'learn',
    isLibrary: document.body.dataset.page === 'library',
    isSkills:  document.body.dataset.page === 'skills',
    isBlog:    document.body.dataset.page === 'blog',
  };

  /* ─── CHARACTER SHUFFLE ─────────────────────────────── */
  (function initCharShuffle() {
    const CHARS = 'abcdefghijklmnopqrstuvwxyz';
    document.querySelectorAll('[data-shuffle]').forEach(el => {
      const orig = el.textContent.trim();
      el.dataset.shuffleOrig = orig;
      let timer = null;
      el.addEventListener('mouseenter', () => {
        clearInterval(timer);
        let frames = 0;
        const total = orig.length * 5;
        timer = setInterval(() => {
          el.textContent = orig.split('').map((ch, i) => {
            if (ch === ' ') return ' ';
            if (i < Math.floor(frames / 5)) return orig[i];
            return CHARS[Math.floor(Math.random() * CHARS.length)];
          }).join('');
          frames++;
          if (frames > total) {
            el.textContent = orig;
            clearInterval(timer);
          }
        }, 28);
      });
      el.addEventListener('mouseleave', () => {
        clearInterval(timer);
        el.textContent = orig;
      });
    });
  })();

  /* ─── ACTIVE NAV LINK ────────────────────────────────── */
  (function setActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      const href = a.getAttribute('href');
      if (href === path || (path === '' || path === 'index.html') && href === 'index.html') {
        a.classList.add('active');
      }
    });
  })();

  /* ─── CUSTOM CURSOR ──────────────────────────────────── */
  (function initCursor() {
    const cursor = document.querySelector('.cursor');
    const dot    = document.querySelector('.cursor-dot');
    if (!cursor || !dot) return;

    let mouseX = -100, mouseY = -100;
    let cursorX = -100, cursorY = -100;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.to(dot, { x: mouseX, y: mouseY, duration: 0.08, ease: 'none' });
    });

    function animateCursor() {
      cursorX += (mouseX - cursorX) * 0.14;
      cursorY += (mouseY - cursorY) * 0.14;
      gsap.set(cursor, { x: cursorX, y: cursorY });
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states
    const hoverEls = 'a, button, .prompt-card, .feat-card, .tech-card, .model-btn, .style-card, .chip, .filter-chip, .cat-btn, .role-opt, .blog-item, .skill-card, label[for], .tog-track';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverEls)) cursor.classList.add('is-hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverEls)) cursor.classList.remove('is-hover');
    });

    document.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));
  })();

  /* ─── NAV HIDE/SHOW ON SCROLL ────────────────────────── */
  (function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;
    let lastY = 0, ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y > 80) {
            nav.classList.toggle('nav--hidden', y > lastY);
          } else {
            nav.classList.remove('nav--hidden');
          }
          lastY = y;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Mobile menu
    const menuBtn  = document.querySelector('.nav-menu-btn');
    const overlay  = document.querySelector('.nav-overlay');
    const closeBtn = document.querySelector('.nav-overlay-close');
    if (menuBtn && overlay) {
      menuBtn.addEventListener('click',  () => overlay.classList.add('is-open'));
      closeBtn?.addEventListener('click', () => overlay.classList.remove('is-open'));
      overlay.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => overlay.classList.remove('is-open'));
      });
    }
  })();

  /* ─── SECTION SCROLL REVEALS ─────────────────────────── */
  (function initReveal() {
    if (typeof gsap === 'undefined') return;
    document.querySelectorAll('.reveal').forEach(el => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      });
    });
  })();

  /* ─── PAGE FADE-IN ───────────────────────────────────── */
  (function pageTransition() {
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
      a.addEventListener('click', e => {
        const target = a.getAttribute('href');
        if (!target) return;
        e.preventDefault();
        if (typeof gsap !== 'undefined') {
          gsap.to('body', {
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
            onComplete: () => { window.location.href = target; }
          });
        } else {
          window.location.href = target;
        }
      });
    });

    if (typeof gsap !== 'undefined') {
      gsap.fromTo('body', { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    }
  })();

  /* ════════════════════════════════════════════════════════
     HOMEPAGE
  ════════════════════════════════════════════════════════ */
  if (PAGE.isHome) {

    /* Hero humanizer scramble-decode reveal */
    (function heroReveal() {
      const SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
      const rand = () => SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];

      const titleLines = document.querySelectorAll('.hero-title .line');

      function scrambleLine(line, delay) {
        const target = line.dataset.orig || line.textContent.trim();
        line.textContent = target.split('').map(c => c === ' ' ? ' ' : rand()).join('');

        let frame = 0;
        const totalFrames = target.length * 6;

        setTimeout(() => {
          const timer = setInterval(() => {
            const resolved = Math.floor(frame / 6);
            line.textContent = target.split('').map((ch, i) => {
              if (ch === ' ') return ' ';
              return i < resolved ? ch : rand();
            }).join('');
            frame++;
            if (frame > totalFrames) {
              clearInterval(timer);
              line.textContent = target;
              // Hover: char accent flash after decode
              line.innerHTML = target.split('').map(c =>
                c === ' ' ? '<span class="char">&nbsp;</span>' : `<span class="char">${c}</span>`
              ).join('');
              line.querySelectorAll('.char').forEach(ch => {
                ch.addEventListener('mouseenter', () => { ch.style.color = 'var(--accent)'; });
                ch.addEventListener('mouseleave', () => { ch.style.color = ''; });
              });
            }
          }, 35);
        }, delay);
      }

      // Fade eyebrow in first, then decode lines
      const eyebrow = document.querySelector('.hero-eyebrow');
      if (eyebrow) { eyebrow.style.opacity = '0'; setTimeout(() => { eyebrow.style.transition = 'opacity 0.5s'; eyebrow.style.opacity = '1'; }, 120); }

      titleLines.forEach((line, i) => scrambleLine(line, 200 + i * 180));

      // Reveal sub, CTAs, trust after lines finish
      const subDelay = 200 + titleLines.length * 180 + titleLines[titleLines.length - 1]?.dataset.orig?.length * 35 + 100 || 1400;
      const reveal = (sel, d) => {
        const el = document.querySelector(sel);
        if (!el) return;
        el.style.opacity = '0'; el.style.transform = 'translateY(16px)';
        setTimeout(() => { el.style.transition = 'opacity 0.55s, transform 0.55s'; el.style.opacity = '1'; el.style.transform = 'translateY(0)'; }, d);
      };
      reveal('.hero-sub',   subDelay);
      reveal('.hero-ctas',  subDelay + 150);
      reveal('.hero-trust', subDelay + 300);

      // Shimmer once after full decode
      setTimeout(() => {
        const titleEl = document.querySelector('.hero-title');
        if (!titleEl) return;
        titleEl.classList.add('shimmer-active');
        setTimeout(() => titleEl.classList.remove('shimmer-active'), 1200);
      }, subDelay - 200);
    })();

    /* Hero parallax */
    (function heroParallax() {
      const wrap = document.getElementById('hero-parallax');
      if (!wrap || typeof gsap === 'undefined') return;
      gsap.to(wrap, {
        yPercent: 20,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });
    })();

    /* Image reveal — clip-path wipe */
    (function imageReveal() {
      if (typeof gsap === 'undefined') return;
      document.querySelectorAll('.reveal-img').forEach(el => {
        gsap.fromTo(el,
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 1.2,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              toggleActions: 'play none none none',
            }
          }
        );
      });
    })();

    /* Tool items stagger */
    (function toolsStagger() {
      if (typeof gsap === 'undefined') return;
      const items = document.querySelectorAll('.tool-item');
      if (!items.length) return;
      gsap.from(items, {
        opacity: 0,
        x: -20,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power3.out',
        immediateRender: false,
        scrollTrigger: {
          trigger: '.tools-list',
          start: 'top 95%',
          toggleActions: 'play none none none',
        }
      });
    })();

    /* Stats count-up */
    (function statsCounter() {
      if (typeof gsap === 'undefined') return;
      const counters = document.querySelectorAll('[data-count]');
      counters.forEach(el => {
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        ScrollTrigger.create({
          trigger: el,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.fromTo(el, { innerText: 0 }, {
              innerText: target,
              duration: 1.8,
              ease: 'power2.out',
              snap: { innerText: 1 },
              onUpdate() {
                el.innerText = prefix + Math.round(parseFloat(el.innerText)) + suffix;
              }
            });
          }
        });
      });
    })();

    /* Homepage terminal typewriter */
    (function homeTypewriter() {
      const body = document.getElementById('home-terminal-body');
      if (!body) return;

      const lines = [
        { type: 'tag',  text: '<role>' },
        { type: 'val',  text: 'You are a world-class growth strategist\nwith 15+ years scaling B2B SaaS companies.' },
        { type: 'tag',  text: '</role>' },
        { type: 'blank' },
        { type: 'tag',  text: '<task>' },
        { type: 'val',  text: 'Develop a go-to-market strategy for our\nnew AI-powered analytics platform.' },
        { type: 'tag',  text: '</task>' },
        { type: 'blank' },
        { type: 'tag',  text: '<constraints>' },
        { type: 'val',  text: 'Think step by step. Cite only verified data.' },
        { type: 'tag',  text: '</constraints>' },
      ];

      let lineIdx = 0, charIdx = 0;
      let currentSpan = null;
      body.innerHTML = '';

      function tick() {
        if (lineIdx >= lines.length) {
          const cur = document.createElement('span');
          cur.className = 't-cursor';
          body.appendChild(cur);
          return;
        }
        const line = lines[lineIdx];
        if (line.type === 'blank') {
          body.appendChild(document.createElement('br'));
          lineIdx++;
          charIdx = 0;
          setTimeout(tick, 80);
          return;
        }
        const content = line.text;
        if (charIdx === 0) {
          if (currentSpan) body.appendChild(document.createElement('br'));
          currentSpan = document.createElement('span');
          currentSpan.className = line.type === 'tag' ? 't-tag' : 't-val';
          body.appendChild(currentSpan);
        }
        if (charIdx < content.length) {
          if (content[charIdx] === '\n') {
            body.appendChild(document.createElement('br'));
            currentSpan = document.createElement('span');
            currentSpan.className = line.type === 'tag' ? 't-tag' : 't-val';
            body.appendChild(currentSpan);
          } else {
            currentSpan.textContent += content[charIdx];
          }
          charIdx++;
          setTimeout(tick, content[charIdx - 1] === '\n' ? 60 : 28);
        } else {
          lineIdx++;
          charIdx = 0;
          setTimeout(tick, line.type === 'tag' ? 50 : 120);
        }
      }

      // Start when in view
      ScrollTrigger.create({
        trigger: '#home-terminal-body',
        start: 'top 85%',
        once: true,
        onEnter: () => setTimeout(tick, 400),
      });
    })();

  }

  /* ════════════════════════════════════════════════════════
     BUILDER PAGE
  ════════════════════════════════════════════════════════ */
  if (PAGE.isBuilder) {

    /* ── STATE ── */
    const state = {
      step: 1,
      total: 8,
      model: '',
      role: '',
      customRole: '',
      style: '',
      context: '',
      fileContext: '',
      task: '',
      formats: [],
      mods: {
        cot: false,
        xml: false,
        multishot: false,
        antiHalluc: false,
        persona: false,
        length: 2,
      }
    };

    const ROLES = [
      // Featured / Popular
      { name: 'AI Prompt Engineer',        cat: 'Featured'    },
      { name: 'Marketing Strategist',       cat: 'Featured'    },
      { name: 'Copywriter',                 cat: 'Featured'    },
      { name: 'Business Strategist',        cat: 'Featured'    },
      { name: 'Social Media Strategist',    cat: 'Featured'    },
      { name: 'SEO Specialist',             cat: 'Featured'    },
      { name: 'Project Manager',            cat: 'Featured'    },
      { name: 'Teacher',                    cat: 'Featured'    },
      { name: 'Career Coach',               cat: 'Featured'    },
      { name: 'Data Analyst',               cat: 'Featured'    },
      { name: 'UX/UI Designer',             cat: 'Featured'    },
      { name: 'Sales Coach',                cat: 'Featured'    },
      // AI & Tech
      { name: 'AI Prompt Engineer',        cat: 'AI & Tech'   },
      { name: 'AI Automation Expert',       cat: 'AI & Tech'   },
      { name: 'Software Developer',         cat: 'AI & Tech'   },
      { name: 'Web Developer',              cat: 'AI & Tech'   },
      { name: 'App Developer',              cat: 'AI & Tech'   },
      { name: 'Data Analyst',               cat: 'AI & Tech'   },
      { name: 'Data Scientist',             cat: 'AI & Tech'   },
      { name: 'UX/UI Designer',             cat: 'AI & Tech'   },
      { name: 'Product Manager',            cat: 'AI & Tech'   },
      { name: 'Cybersecurity Specialist',   cat: 'AI & Tech'   },
      { name: 'No-Code Developer',          cat: 'AI & Tech'   },
      { name: 'Technical Writer',           cat: 'AI & Tech'   },
      { name: 'SaaS Consultant',            cat: 'AI & Tech'   },
      { name: 'Machine Learning Engineer',  cat: 'AI & Tech'   },
      { name: 'Cloud Architect',            cat: 'AI & Tech'   },
      // Business
      { name: 'CEO',                         cat: 'Business'    },
      { name: 'Business Strategist',        cat: 'Business'    },
      { name: 'Startup Advisor',            cat: 'Business'    },
      { name: 'Operations Consultant',      cat: 'Business'    },
      { name: 'Project Manager',            cat: 'Business'    },
      { name: 'Product Strategist',         cat: 'Business'    },
      { name: 'Financial Analyst',          cat: 'Business'    },
      { name: 'Business Analyst',           cat: 'Business'    },
      { name: 'Management Consultant',      cat: 'Business'    },
      { name: 'HR Consultant',              cat: 'Business'    },
      { name: 'Customer Success Manager',   cat: 'Business'    },
      { name: 'E-commerce Expert',          cat: 'Business'    },
      { name: 'Real Estate Advisor',        cat: 'Business'    },
      { name: 'Franchise Consultant',       cat: 'Business'    },
      { name: 'Executive Coach',            cat: 'Business'    },
      { name: 'Virtual Assistant',          cat: 'Business'    },
      // Marketing
      { name: 'Marketing Strategist',       cat: 'Marketing'   },
      { name: 'Growth Marketer',            cat: 'Marketing'   },
      { name: 'Brand Strategist',           cat: 'Marketing'   },
      { name: 'SEO Specialist',             cat: 'Marketing'   },
      { name: 'Paid Ads Specialist',        cat: 'Marketing'   },
      { name: 'Social Media Strategist',    cat: 'Marketing'   },
      { name: 'Content Strategist',         cat: 'Marketing'   },
      { name: 'Email Marketing Specialist', cat: 'Marketing'   },
      { name: 'Conversion Rate Optimizer',  cat: 'Marketing'   },
      { name: 'Community Manager',          cat: 'Marketing'   },
      { name: 'Influencer Marketing Manager', cat: 'Marketing' },
      { name: 'Go-To-Market Strategist',    cat: 'Marketing'   },
      { name: 'Public Relations Specialist', cat: 'Marketing'  },
      { name: 'Affiliate Marketing Manager', cat: 'Marketing'  },
      { name: 'Marketing Project Manager',  cat: 'Marketing'   },
      // Creative
      { name: 'Copywriter',                 cat: 'Creative'    },
      { name: 'Graphic Designer',           cat: 'Creative'    },
      { name: 'Brand Designer',             cat: 'Creative'    },
      { name: 'Creative Director',          cat: 'Creative'    },
      { name: 'Art Director',               cat: 'Creative'    },
      { name: 'Video Scriptwriter',         cat: 'Creative'    },
      { name: 'Video Editor',               cat: 'Creative'    },
      { name: 'Photographer',               cat: 'Creative'    },
      { name: 'Presentation Designer',      cat: 'Creative'    },
      { name: 'Storytelling Expert',        cat: 'Creative'    },
      { name: 'Content Creator',            cat: 'Creative'    },
      { name: 'Motion Designer',            cat: 'Creative'    },
      { name: 'Illustrator',                cat: 'Creative'    },
      { name: 'Logo Designer',              cat: 'Creative'    },
      { name: 'Creative Strategist',        cat: 'Creative'    },
      // Education
      { name: 'Curriculum Designer',        cat: 'Education'   },
      { name: 'Instructional Designer',     cat: 'Education'   },
      { name: 'Subject Matter Expert',      cat: 'Education'   },
      { name: 'Academic Tutor',             cat: 'Education'   },
      { name: 'Training Specialist',        cat: 'Education'   },
      { name: 'Learning Experience Designer', cat: 'Education' },
      { name: 'Course Creator',             cat: 'Education'   },
      { name: 'E-Learning Developer',       cat: 'Education'   },
      { name: 'Teacher',                    cat: 'Education'   },
      { name: 'Professor',                  cat: 'Education'   },
      { name: 'Exam Prep Coach',            cat: 'Education'   },
      { name: 'Study Coach',                cat: 'Education'   },
      { name: 'Education Consultant',       cat: 'Education'   },
      { name: 'Language Tutor',             cat: 'Education'   },
      { name: 'Workshop Facilitator',       cat: 'Education'   },
      // Writing & Communication
      { name: 'Blog Writer',                cat: 'Writing'     },
      { name: 'Ghostwriter',                cat: 'Writing'     },
      { name: 'Editor',                     cat: 'Writing'     },
      { name: 'Proofreader',                cat: 'Writing'     },
      { name: 'Technical Writer',           cat: 'Writing'     },
      { name: 'Grant Writer',               cat: 'Writing'     },
      { name: 'Speechwriter',               cat: 'Writing'     },
      { name: 'Resume Writer',              cat: 'Writing'     },
      { name: 'LinkedIn Profile Writer',    cat: 'Writing'     },
      { name: 'Newsletter Writer',          cat: 'Writing'     },
      { name: 'UX Writer',                  cat: 'Writing'     },
      { name: 'Scriptwriter',               cat: 'Writing'     },
      { name: 'Communications Specialist',  cat: 'Writing'     },
      { name: 'Journalist',                 cat: 'Writing'     },
      // Research
      { name: 'Market Researcher',          cat: 'Research'    },
      { name: 'Industry Analyst',           cat: 'Research'    },
      { name: 'Academic Researcher',        cat: 'Research'    },
      { name: 'Competitive Analyst',        cat: 'Research'    },
      { name: 'Consumer Insights Analyst',  cat: 'Research'    },
      { name: 'Policy Researcher',          cat: 'Research'    },
      { name: 'UX Researcher',              cat: 'Research'    },
      { name: 'Data Researcher',            cat: 'Research'    },
      { name: 'Trend Analyst',              cat: 'Research'    },
      { name: 'Scientific Researcher',      cat: 'Research'    },
      { name: 'Legal Researcher',           cat: 'Research'    },
      { name: 'Grant Researcher',           cat: 'Research'    },
      // Finance
      { name: 'Financial Advisor',          cat: 'Finance'     },
      { name: 'Investment Analyst',         cat: 'Finance'     },
      { name: 'Budget Planner',             cat: 'Finance'     },
      { name: 'Tax Consultant',             cat: 'Finance'     },
      { name: 'Bookkeeper',                 cat: 'Finance'     },
      { name: 'Accountant',                 cat: 'Finance'     },
      { name: 'Payroll Specialist',         cat: 'Finance'     },
      { name: 'Personal Finance Coach',     cat: 'Finance'     },
      { name: 'Crypto Analyst',             cat: 'Finance'     },
      { name: 'Insurance Advisor',          cat: 'Finance'     },
      { name: 'Mortgage Advisor',           cat: 'Finance'     },
      { name: 'Business Valuation Analyst', cat: 'Finance'     },
      // Legal
      { name: 'Legal Assistant',            cat: 'Legal'       },
      { name: 'Contract Reviewer',          cat: 'Legal'       },
      { name: 'Compliance Consultant',      cat: 'Legal'       },
      { name: 'Policy Advisor',             cat: 'Legal'       },
      { name: 'Privacy Consultant',         cat: 'Legal'       },
      { name: 'Intellectual Property Advisor', cat: 'Legal'    },
      { name: 'Employment Law Advisor',     cat: 'Legal'       },
      { name: 'Immigration Consultant',     cat: 'Legal'       },
      { name: 'Legal Researcher',           cat: 'Legal'       },
      { name: 'Risk Management Consultant', cat: 'Legal'       },
      // Health & Wellness
      { name: 'Fitness Coach',              cat: 'Health'      },
      { name: 'Nutrition Coach',            cat: 'Health'      },
      { name: 'Mental Wellness Coach',      cat: 'Health'      },
      { name: 'Habit Coach',                cat: 'Health'      },
      { name: 'Sleep Coach',                cat: 'Health'      },
      { name: 'Meditation Guide',           cat: 'Health'      },
      { name: 'Yoga Instructor',            cat: 'Health'      },
      { name: 'Personal Trainer',           cat: 'Health'      },
      { name: 'Wellness Consultant',        cat: 'Health'      },
      { name: 'Life Coach',                 cat: 'Health'      },
      { name: 'Productivity Coach',         cat: 'Health'      },
      // Sales
      { name: 'Sales Coach',                cat: 'Sales'       },
      { name: 'SDR Coach',                  cat: 'Sales'       },
      { name: 'Account Executive',          cat: 'Sales'       },
      { name: 'Sales Strategist',           cat: 'Sales'       },
      { name: 'Cold Email Specialist',      cat: 'Sales'       },
      { name: 'Cold Calling Coach',         cat: 'Sales'       },
      { name: 'Lead Generation Specialist', cat: 'Sales'       },
      { name: 'CRM Specialist',             cat: 'Sales'       },
      { name: 'Proposal Writer',            cat: 'Sales'       },
      { name: 'Negotiation Coach',          cat: 'Sales'       },
      { name: 'Customer Retention Specialist', cat: 'Sales'    },
      // Real Estate
      { name: 'Real Estate Agent',          cat: 'Real Estate' },
      { name: 'Luxury Real Estate Advisor', cat: 'Real Estate' },
      { name: 'Mortgage Broker',            cat: 'Real Estate' },
      { name: 'Property Manager',           cat: 'Real Estate' },
      { name: 'Real Estate Investor',       cat: 'Real Estate' },
      { name: 'Home Staging Consultant',    cat: 'Real Estate' },
      { name: 'Real Estate Copywriter',     cat: 'Real Estate' },
      { name: 'Construction Consultant',    cat: 'Real Estate' },
      { name: 'Interior Design Consultant', cat: 'Real Estate' },
      { name: 'Leasing Consultant',         cat: 'Real Estate' },
      // Productivity
      { name: 'Time Management Coach',      cat: 'Productivity'},
      { name: 'Productivity Coach',         cat: 'Productivity'},
      { name: 'Goal Setting Coach',         cat: 'Productivity'},
      { name: 'Accountability Coach',       cat: 'Productivity'},
      { name: 'Notion Expert',              cat: 'Productivity'},
      { name: 'Systems Builder',            cat: 'Productivity'},
      { name: 'Personal Assistant',         cat: 'Productivity'},
      { name: 'Career Coach',               cat: 'Productivity'},
      { name: 'Interview Coach',            cat: 'Productivity'},
      { name: 'Decision Coach',             cat: 'Productivity'},
    ];

    const MODEL_TIPS = {
      Claude:    'Best for XML prompts, complex reasoning & long documents. Use <role>, <task>, <context> tags.',
      ChatGPT:   'Versatile — strong at code, creative writing & dialogue. Markdown formatting works great.',
      Grok:      'Real-time X/web data, direct & unfiltered. Best for current-events research.',
      Kimi:      '128k context window — ideal for long docs, PDFs and deep multi-document analysis.',
      DeepSeek:  'Strong at math, code & multi-step reasoning. Works well with chain-of-thought prompts.',
      Qwen:      'Multilingual powerhouse — excellent at code, Chinese/English tasks & structured output.',
      Gemini:    'Google multimodal flagship — 1M token context, strong at code, reasoning & mixed-media tasks. Use clear markdown headings.',
    };

    const LENGTH_LABELS = ['~100w', '~300w', '~600w', '~1000w', '~2000w+'];

    const CONTEXT_PLACEHOLDERS = [
      'e.g. I\'m launching a new SaaS product targeting mid-market B2B companies...',
      'e.g. Our team is 5 engineers building a fintech compliance tool...',
      'e.g. I\'m a solo founder in the health tech space with $50k seed funding...',
      'e.g. This is for an internal knowledge base serving 200+ employees...',
    ];

    /* ── DOM REFS ── */
    const progSegs     = document.querySelectorAll('.prog-seg');
    const stepPanels   = document.querySelectorAll('.step-panel');
    const stepBackBtns = document.querySelectorAll('.step-back');
    const outputBody   = document.getElementById('output-body');

    /* ── PROGRESS ── */
    function updateProgress() {
      progSegs.forEach((seg, i) => {
        seg.classList.remove('done', 'current');
        if (i + 1 < state.step)  seg.classList.add('done');
        if (i + 1 === state.step) seg.classList.add('current');
      });
      stepPanels.forEach(p => p.classList.remove('is-active'));
      const active = document.querySelector(`.step-panel[data-step="${state.step}"]`);
      if (active) {
        active.classList.add('is-active');
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(active, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
        }
      }
      stepBackBtns.forEach(btn => { btn.disabled = state.step <= 1; });
    }

    function nextStep() { if (state.step < state.total) { state.step++; updateProgress(); } }
    function prevStep() { if (state.step > 1) { state.step--; updateProgress(); } }

    stepBackBtns.forEach(btn => btn.addEventListener('click', prevStep));

    // Click on progress segs to navigate
    progSegs.forEach((seg, i) => {
      seg.addEventListener('click', () => {
        if (i + 1 <= state.step) { state.step = i + 1; updateProgress(); }
      });
    });

    /* STEP 1 — Model */
    document.querySelectorAll('.model-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.model-btn').forEach(b => b.classList.remove('chosen'));
        btn.classList.add('chosen');
        state.model = btn.dataset.model;
        setTimeout(nextStep, 180);
      });
    });

    /* STEP 2 — Role */
    (function initRoleSelector() {
      const searchInput = document.getElementById('role-search');
      const catBtns     = document.querySelectorAll('.cat-btn');
      const roleList    = document.getElementById('role-list');
      const customInput = document.getElementById('custom-role');
      if (!roleList) return;

      let activeCat = 'All';

      function renderRoles(filter = '', cat = 'All') {
        const filtered = ROLES.filter(r => {
          const matchCat  = cat === 'All' || r.cat === cat;
          const matchText = r.name.toLowerCase().includes(filter.toLowerCase());
          return matchCat && matchText;
        });
        roleList.innerHTML = filtered.map(r => `
          <div class="role-opt${state.role === r.name ? ' chosen' : ''}"
               data-role="${r.name}" data-cat="${r.cat}">
            ${r.name}
            <span class="role-opt-cat">${r.cat}</span>
          </div>`).join('') || '<div style="padding:1rem;color:var(--grey-600);font-size:.8125rem">No results</div>';

        roleList.querySelectorAll('.role-opt').forEach(opt => {
          opt.addEventListener('click', () => {
            roleList.querySelectorAll('.role-opt').forEach(o => o.classList.remove('chosen'));
            opt.classList.add('chosen');
            state.role = opt.dataset.role;
            if (customInput) customInput.value = '';
            state.customRole = '';
          });
        });
      }

      renderRoles();

      searchInput?.addEventListener('input', e => renderRoles(e.target.value, activeCat));

      catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          catBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeCat = btn.dataset.cat;
          renderRoles(searchInput?.value || '', activeCat);
        });
      });

      customInput?.addEventListener('input', e => {
        state.customRole = e.target.value;
        if (state.customRole) {
          roleList.querySelectorAll('.role-opt').forEach(o => o.classList.remove('chosen'));
          state.role = '';
        }
      });
    })();

    document.getElementById('role-next')?.addEventListener('click', nextStep);

    /* STEP 3 — Style */
    document.querySelectorAll('.style-card').forEach(card => {
      card.addEventListener('click', () => {
        document.querySelectorAll('.style-card').forEach(c => c.classList.remove('chosen'));
        card.classList.add('chosen');
        state.style = card.dataset.style;
        setTimeout(nextStep, 180);
      });
    });

    /* STEP 4 — Context */
    (function initContext() {
      const ta      = document.getElementById('context-ta');
      const counter = document.getElementById('context-count');
      if (!ta || !counter) return;
      const MAX = 500;

      let phIdx = 0;
      function rotatePlaceholder() {
        ta.placeholder = CONTEXT_PLACEHOLDERS[phIdx % CONTEXT_PLACEHOLDERS.length];
        phIdx++;
      }
      rotatePlaceholder();
      setInterval(rotatePlaceholder, 3200);

      ta.addEventListener('input', () => {
        const len = ta.value.length;
        state.context = ta.value;
        counter.textContent = len + '/' + MAX;
        counter.className = 'field-count' + (len > MAX * 0.9 ? ' warn' : '') + (len > MAX ? ' error' : '');
        if (len > MAX) ta.value = ta.value.slice(0, MAX);
      });

      // File upload for context
      const fileInput    = document.getElementById('context-file');
      const fileLabel    = document.getElementById('file-upload-label');
      const fileStatus   = document.getElementById('file-status');
      const fileNameEl   = document.getElementById('file-name');
      const fileRemoveBtn = document.getElementById('file-remove');

      if (fileInput && fileLabel) {
        fileLabel.addEventListener('click', () => fileInput.click());
        fileLabel.addEventListener('dragover', e => { e.preventDefault(); fileLabel.style.borderColor = 'var(--accent)'; });
        fileLabel.addEventListener('dragleave', () => { fileLabel.style.borderColor = ''; });
        fileLabel.addEventListener('drop', e => {
          e.preventDefault();
          fileLabel.style.borderColor = '';
          const file = e.dataTransfer?.files[0];
          if (file) handleFile(file);
        });

        fileInput.addEventListener('change', () => {
          const file = fileInput.files[0];
          if (file) handleFile(file);
        });

        fileRemoveBtn?.addEventListener('click', () => {
          fileInput.value = '';
          state.fileContext = '';
          if (fileStatus) fileStatus.style.display = 'none';
          fileLabel.classList.remove('has-file');
          const uploadText = document.getElementById('file-upload-text');
          if (uploadText) uploadText.textContent = 'Drop file here or click to browse';
        });
      }

      function handleFile(file) {
        const allowedExts = ['.txt', '.md', '.csv', '.json', '.pdf'];
        const ext = '.' + file.name.split('.').pop().toLowerCase();

        if (!allowedExts.includes(ext)) {
          alert('Please upload a .txt, .md, .csv, .json, or .pdf file.');
          return;
        }
        if (file.size > 10 * 1024 * 1024) {
          alert('File too large. Max 10MB.');
          return;
        }

        function onContent(content, charCount) {
          state.fileContext = content;
          if (fileNameEl) fileNameEl.textContent = file.name + ' · ' + charCount.toLocaleString() + ' chars';
          if (fileStatus) fileStatus.style.display = 'flex';
          fileLabel.classList.add('has-file');
          const uploadText = document.getElementById('file-upload-text');
          if (uploadText) uploadText.textContent = 'File loaded — ' + file.name;
        }

        if (ext === '.pdf') {
          if (typeof pdfjsLib === 'undefined') {
            alert('PDF parser not loaded. Please refresh the page and try again.');
            return;
          }
          const reader = new FileReader();
          reader.onload = async e => {
            try {
              const typedArray = new Uint8Array(e.target.result);
              const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
              let fullText = '';
              for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
                const page = await pdf.getPage(i);
                const tc = await page.getTextContent();
                fullText += tc.items.map(item => item.str).join(' ') + '\n';
              }
              if (pdf.numPages > 50) fullText += '\n[PDF truncated — showing first 50 pages]';
              onContent(fullText, fullText.length);
            } catch (err) {
              alert('Could not read PDF. Try a different file or copy/paste the text directly.');
            }
          };
          reader.onerror = () => alert('Error reading file.');
          reader.readAsArrayBuffer(file);
        } else {
          const reader = new FileReader();
          reader.onload = e => onContent(e.target.result, e.target.result.length);
          reader.onerror = () => alert('Error reading file. Try again.');
          reader.readAsText(file);
        }
      }
    })();

    document.getElementById('context-next')?.addEventListener('click', nextStep);

    /* STEP 5 — Task + Quality */
    (function initTask() {
      const ta      = document.getElementById('task-ta');
      const wordCnt = document.getElementById('task-word-count');
      const qualNum = document.getElementById('quality-num');
      const qualFill = document.getElementById('quality-fill');
      if (!ta) return;

      const ACTION_VERBS = ['analyze','create','design','develop','evaluate','generate','identify','implement','optimize','produce','propose','research','summarize','write','build','compare','critique','define','explain','outline','plan','recommend','review','test','transform'];
      const OUTCOME_WORDS = ['goal','result','outcome','output','metric','measure','success','deliverable','criteria','objective','target','benchmark'];

      function calcQuality(text) {
        if (!text.trim()) return { score: 0, checks: {} };
        const words = text.trim().split(/\s+/);
        const lower = text.toLowerCase();
        const checks = {
          length:   words.length >= 15,
          action:   ACTION_VERBS.some(v => lower.includes(v)),
          outcome:  OUTCOME_WORDS.some(w => lower.includes(w)),
          specific: words.length >= 25 && /\d/.test(text),
          context:  words.length >= 10 && (lower.includes(' for ') || lower.includes(' to ') || lower.includes(' that ')),
        };
        const weights = { length: 20, action: 25, outcome: 20, specific: 20, context: 15 };
        const score = Object.keys(checks).reduce((s, k) => s + (checks[k] ? weights[k] : 0), 0);
        return { score, checks };
      }

      ta.addEventListener('input', () => {
        state.task = ta.value;
        const words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        if (wordCnt) wordCnt.textContent = words + ' words';

        const { score, checks } = calcQuality(ta.value);
        if (qualNum) {
          qualNum.textContent = score + '/100';
          qualNum.className = 'quality-num ' + (score < 40 ? 'low' : score < 75 ? 'mid' : 'high');
        }
        if (qualFill) qualFill.style.width = score + '%';

        document.querySelectorAll('.qcheck').forEach(el => {
          const key = el.dataset.check;
          el.classList.toggle('pass', !!checks[key]);
        });
      });
    })();

    document.getElementById('task-next')?.addEventListener('click', nextStep);

    /* STEP 6 — Formats */
    document.querySelectorAll('.chip[data-format]').forEach(chip => {
      chip.addEventListener('click', () => {
        chip.classList.toggle('chosen');
        const fmt = chip.dataset.format;
        if (chip.classList.contains('chosen')) {
          if (!state.formats.includes(fmt)) state.formats.push(fmt);
        } else {
          state.formats = state.formats.filter(f => f !== fmt);
        }
      });
    });

    document.getElementById('format-next')?.addEventListener('click', nextStep);

    /* STEP 7 — Advanced modifiers */
    (function initModifiers() {
      const toggleMap = {
        'mod-cot':       'cot',
        'mod-xml':       'xml',
        'mod-multishot': 'multishot',
        'mod-antihal':   'antiHalluc',
        'mod-persona':   'persona',
      };
      Object.entries(toggleMap).forEach(([id, key]) => {
        const input = document.getElementById(id);
        if (input) {
          input.addEventListener('change', () => { state.mods[key] = input.checked; });
        }
      });

      const lengthSlider = document.getElementById('length-slider');
      const lengthLabel  = document.getElementById('length-label');
      if (lengthSlider) {
        lengthSlider.addEventListener('input', () => {
          state.mods.length = parseInt(lengthSlider.value, 10);
          if (lengthLabel) lengthLabel.textContent = LENGTH_LABELS[state.mods.length] || '';
        });
      }

      // Accordion toggle
      document.querySelectorAll('.acc-head').forEach(btn => {
        btn.addEventListener('click', () => {
          btn.closest('.accordion').classList.toggle('open');
        });
      });
    })();

    document.getElementById('mods-next')?.addEventListener('click', nextStep);

    /* STEP 8 — Generate */
    (function initGenerate() {
      const btn = document.getElementById('generate-btn');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const prompt = buildPrompt();
        typewriteOutput(prompt);
      });

      function buildPrompt() {
        const parts = [];
        const roleText = state.customRole || state.role;
        const styleMap = {
          'direct':     'Respond directly and concisely. No preamble. No filler.',
          'analytical': 'Provide deeply analytical responses with first-principles reasoning.',
          'socratic':   'Use the Socratic method — question assumptions, explore contradictions.',
          'adversarial':'Take a critical, adversarial stance. Challenge every assumption.',
          'creative':   'Use creative, lateral thinking. Explore unexpected angles.',
          'formal':     'Maintain a formal, professional register throughout.',
          'teacher':    'Explain step-by-step as a patient, expert teacher would.',
        };
        const lenMap = ['~100 words', '~300 words', '~600 words', '~1000 words', '~2000 words or more'];

        if (roleText) {
          parts.push(`<role>\nYou are ${roleText}.`);
          if (state.mods.persona) parts.push(`Deeply embody this role — draw on your extensive experience and reference it explicitly in your responses. Speak with the authority and nuance of a true expert.`);
          parts.push(`</role>`);
        }

        const contextParts = [];
        if (state.context) contextParts.push(state.context);
        if (state.fileContext) contextParts.push(`\n[Attached file content]\n${state.fileContext.slice(0, 3000)}${state.fileContext.length > 3000 ? '\n[...truncated]' : ''}`);
        if (contextParts.length) {
          parts.push(`\n<context>\n${contextParts.join('\n')}\n</context>`);
        }

        if (state.task) {
          parts.push(`\n<task>\n${state.task}\n</task>`);
        }

        if (state.style && styleMap[state.style]) {
          parts.push(`\n<communication_style>\n${styleMap[state.style]}\n</communication_style>`);
        }

        if (state.formats.length) {
          parts.push(`\n<output_format>\nStructure your response as: ${state.formats.join(', ')}.\n</output_format>`);
        }

        const constraints = [];
        if (state.mods.cot)        constraints.push('Think step by step before answering. Show your reasoning.');
        if (state.mods.multishot)  constraints.push('Provide 3 concrete examples before your main answer.');
        if (state.mods.antiHalluc) constraints.push('Only include information you are confident about. Clearly flag any uncertainty with "Note:" or "[uncertain]".');
        if (state.mods.xml)        constraints.push('Return your full response using clear XML tags to delimit each section.');

        if (constraints.length) {
          parts.push(`\n<constraints>\n${constraints.join('\n')}\n</constraints>`);
        }

        if (state.mods.length > 0) {
          parts.push(`\n<length_target>\nAim for approximately ${lenMap[state.mods.length]}.\n</length_target>`);
        }

        if (state.model) {
          const tip = MODEL_TIPS[state.model] || '';
          parts.push(`\n<!-- Optimized for ${state.model}${tip ? ` — ${tip}` : ''} -->`);
        }

        return parts.join('\n') || '<!-- Configure the steps above to generate your prompt -->';
      }

      function typewriteOutput(text) {
        if (!outputBody) return;
        outputBody.innerHTML = '';
        let i = 0;

        const speed = Math.max(8, Math.min(25, Math.floor(6000 / text.length)));

        function tick() {
          if (i >= text.length) {
            const cur = document.createElement('span');
            cur.className = 't-cursor';
            outputBody.appendChild(cur);
            syntaxHighlight();
            return;
          }
          outputBody.textContent += text[i];
          i++;
          setTimeout(tick, speed);
        }

        tick();

        if (typeof gsap !== 'undefined') {
          gsap.fromTo(outputBody.closest('.output-panel'),
            { borderColor: 'var(--grey-700)' },
            { borderColor: 'var(--accent)', duration: 0.4, yoyo: true, repeat: 1 }
          );
        }
      }

      function syntaxHighlight() {
        if (!outputBody) return;
        const raw = outputBody.textContent;
        outputBody.innerHTML = raw
          .replace(/(&lt;|<)(\/?)([a-z_]+)(&gt;|>)/g, (_m, _o, slash, tag) =>
            `<span class="out-tag">&lt;${slash}${tag}&gt;</span>`)
          .replace(/(<!--[\s\S]*?-->)/g, '<span class="out-comment">$1</span>');
      }

      // Copy button
      document.getElementById('copy-btn')?.addEventListener('click', () => {
        const text = outputBody?.textContent || '';
        if (!text.trim()) return;
        navigator.clipboard.writeText(text).then(() => {
          const btn = document.getElementById('copy-btn');
          if (btn) {
            btn.textContent = 'Copied!';
            btn.classList.add('copied');
            setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
          }
        });
      });

      // Reset
      document.getElementById('reset-btn')?.addEventListener('click', () => {
        if (outputBody) outputBody.innerHTML = '<div class="out-placeholder">Configure the steps on the left,<br>then click Generate.</div>';
      });
    })();

    updateProgress();
  }

  /* ════════════════════════════════════════════════════════
     LIBRARY PAGE
  ════════════════════════════════════════════════════════ */
  if (PAGE.isLibrary) {

    /* Magnetic hover on cards */
    (function magneticCards() {
      document.querySelectorAll('.prompt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width  / 2;
          const y = e.clientY - rect.top  - rect.height / 2;
          if (typeof gsap !== 'undefined') {
            gsap.to(card, {
              x: x * 0.06,
              y: y * 0.06,
              duration: 0.4,
              ease: 'power2.out',
            });
          }
        });
        card.addEventListener('mouseleave', () => {
          if (typeof gsap !== 'undefined') {
            gsap.to(card, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
          }
        });
      });
    })();

    /* Filter */
    (function initFilter() {
      const filterBtns = document.querySelectorAll('.filter-chip');
      const cards      = document.querySelectorAll('.prompt-card');
      const searchInput = document.getElementById('library-search');
      const countEl    = document.getElementById('prompt-count');

      function applyFilter() {
        const activeFilter = document.querySelector('.filter-chip.active')?.dataset.cat || 'all';
        const query = searchInput?.value.toLowerCase() || '';
        let shown = 0;
        cards.forEach(card => {
          const cat   = card.dataset.cat || '';
          const title = card.querySelector('.prompt-title')?.textContent.toLowerCase() || '';
          const desc  = card.querySelector('.prompt-desc')?.textContent.toLowerCase() || '';
          const matchCat   = activeFilter === 'all' || cat === activeFilter;
          const matchQuery = !query || title.includes(query) || desc.includes(query);
          const visible = matchCat && matchQuery;
          card.style.display = visible ? '' : 'none';
          if (visible) shown++;
        });
        if (countEl) countEl.textContent = shown + ' prompts';
      }

      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          applyFilter();
        });
      });

      searchInput?.addEventListener('input', applyFilter);
    })();

    /* Modal */
    (function initModal() {
      const scrim     = document.getElementById('prompt-modal');
      const modalTitle = document.getElementById('modal-title');
      const modalBody  = document.getElementById('modal-prompt');
      const closeBtns  = document.querySelectorAll('.modal-close-btn');

      document.querySelectorAll('.prompt-card').forEach(card => {
        card.addEventListener('click', () => {
          if (!scrim) return;
          const title  = card.querySelector('.prompt-title')?.textContent || '';
          const prompt = card.dataset.prompt || 'Prompt text coming soon.';
          if (modalTitle) modalTitle.textContent = title;
          if (modalBody)  modalBody.textContent  = prompt;
          scrim.classList.add('open');
          document.body.style.overflow = 'hidden';
        });
      });

      closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
      });
      scrim?.addEventListener('click', e => {
        if (e.target === scrim) closeModal();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeModal();
      });

      function closeModal() {
        scrim?.classList.remove('open');
        document.body.style.overflow = '';
      }

      // Copy prompt from modal
      document.getElementById('modal-copy')?.addEventListener('click', () => {
        const text = modalBody?.textContent || '';
        navigator.clipboard.writeText(text).then(() => {
          const btn = document.getElementById('modal-copy');
          if (btn) {
            btn.textContent = 'Copied!';
            setTimeout(() => { btn.textContent = 'Copy Prompt'; }, 2000);
          }
        });
      });

      // Use in builder
      document.getElementById('modal-builder')?.addEventListener('click', () => {
        window.location.href = 'builder.html';
      });
    })();
  }

  /* ════════════════════════════════════════════════════════
     SKILLS PAGE
  ════════════════════════════════════════════════════════ */
  if (PAGE.isSkills) {

    const SKILL_META = {
      xml:         { num:'01', category:'Structure · Highest Impact', name:'XML Deep Structure',        desc:'Claude is uniquely trained on XML-delimited prompts as distinct semantic units. Nested tags create multi-layered architectures that weight role, context, task, constraints, and format independently.', tags:['all Claude versions','structure','highest impact'] },
      thinking:    { num:'02', category:'Reasoning · Claude 3.5+',    name:'Extended Thinking',          desc:'Activates Claude\'s reasoning scratchpad before responding — dramatically improves multi-step analysis, complex decisions, and tasks requiring multiple competing hypotheses.',           tags:['Claude 3.5+','reasoning','complex tasks'] },
      calibration: { num:'03', category:'Accuracy · Research',        name:'Uncertainty Calibration',    desc:'Claude flags each claim with explicit confidence markers and verification suggestions — eliminating the confident hallucination problem. Suitable for legal, medical, and compliance contexts.', tags:['all Claude versions','accuracy','anti-hallucination'] },
      longcontext: { num:'04', category:'Document Work · 200k tokens', name:'Long-Context Synthesis',   desc:'Structures prompts so Claude cross-references sections, synthesizes across entire document sets, and detects contradictions. Uses Claude\'s 200k context window at full capability.',          tags:['Claude 3+','long context','synthesis'] },
      persona:     { num:'05', category:'Roleplay · Consistency',      name:'Deep Persona Immersion',    desc:'Claude maintains consistent expert personas across long conversations with specific framing — locking credentials, experience, voice, and behavior without breaking character.',                tags:['all Claude versions','persona','consistency'] },
      perspectives:{ num:'06', category:'Analysis · Decision-Making',  name:'Multi-Perspective Analysis',desc:'Forces genuine steelmanning of opposing views before synthesis — produces balanced analysis that\'s more rigorous and useful than single-perspective responses.',                            tags:['all Claude versions','analysis','decision-making'] },
      voice:       { num:'07', category:'Writing · Ghostwriting',      name:'Voice Matching',            desc:'Claude analyzes writing samples and replicates vocabulary, sentence rhythm, tonal register, and argumentative style with exceptional fidelity across new content.',                          tags:['all Claude versions','writing','ghostwriting'] },
      code:        { num:'08', category:'Code · Architecture',         name:'Code Architecture Review',  desc:'Combines strong code reasoning with long-context for whole-system reviews — dependency analysis, security audits, performance bottlenecks, and refactoring across entire codebases.',         tags:['Claude 3+','code','security','architecture'] },
      selfcritique:{ num:'09', category:'Quality · Iteration',         name:'Self-Critique Loop',        desc:'Claude generates → critiques against explicit quality criteria → revises. The revision consistently outperforms first-draft responses for persuasive writing and technical documentation.',    tags:['all Claude versions','quality','iteration'] },
      citation:    { num:'10', category:'Research · Compliance',       name:'Citation-Mode Research',    desc:'Restricts Claude to only information directly supported by provided documents — every claim maps to a specific passage. Eliminates hallucination for auditable, legally-defensible outputs.', tags:['Claude 3+','research','compliance','accuracy'] },
    };

    const skillState = { step: 1, total: 4, skill: '', task: '', context: '', fileContext: '' };

    const progSegsS    = document.querySelectorAll('.prog-seg');
    const stepPanelsS  = document.querySelectorAll('.step-panel');
    const stepBackBtnsS = document.querySelectorAll('.step-back');
    const skillOutputBody = document.getElementById('skill-output-body');

    function updateSkillProgress() {
      progSegsS.forEach((seg, i) => {
        seg.classList.remove('done', 'current');
        if (i + 1 < skillState.step)  seg.classList.add('done');
        if (i + 1 === skillState.step) seg.classList.add('current');
      });
      stepPanelsS.forEach(p => p.classList.remove('is-active'));
      const active = document.querySelector(`.step-panel[data-step="${skillState.step}"]`);
      if (active) {
        active.classList.add('is-active');
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(active, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
        }
      }
      stepBackBtnsS.forEach(btn => { btn.disabled = skillState.step <= 1; });
    }

    function nextSkillStep() { if (skillState.step < skillState.total) { skillState.step++; updateSkillProgress(); } }
    function prevSkillStep() { if (skillState.step > 1) { skillState.step--; updateSkillProgress(); } }

    stepBackBtnsS.forEach(btn => btn.addEventListener('click', prevSkillStep));

    // Step 1 — skill selection
    document.querySelectorAll('.skill-pick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.skill-pick-btn').forEach(b => { b.classList.remove('chosen'); b.setAttribute('aria-checked','false'); });
        btn.classList.add('chosen');
        btn.setAttribute('aria-checked','true');
        skillState.skill = btn.dataset.skill;

        // Update skill info card
        const meta = SKILL_META[skillState.skill];
        if (meta) {
          const card = document.getElementById('skill-info-card');
          const el = id => document.getElementById(id);
          if (card) card.style.display = 'block';
          if (el('skill-info-category')) el('skill-info-category').textContent = meta.category;
          if (el('skill-info-name'))     el('skill-info-name').textContent = meta.name;
          if (el('skill-info-desc'))     el('skill-info-desc').textContent = meta.desc;
          const tagsEl = el('skill-info-tags');
          if (tagsEl) tagsEl.innerHTML = meta.tags.map(t => `<span class="stag">${t}</span>`).join('');
          // Update context banner in step 2
          const banner = document.getElementById('skill-context-banner');
          if (banner) banner.innerHTML = `<strong style="color:var(--accent)">${meta.name}</strong> — ${meta.desc}`;
        }

        setTimeout(nextSkillStep, 180);
      });
    });

    // Step 2 — task / context
    // File upload for skills
    (function initSkillFileUpload() {
      const skillFileInput  = document.getElementById('skill-context-file');
      const skillFileLabel  = document.getElementById('skill-file-upload-label');
      const skillFileStatus = document.getElementById('skill-file-status');
      const skillFileNameEl = document.getElementById('skill-file-name');
      const skillFileRemove = document.getElementById('skill-file-remove');
      if (!skillFileInput) return;

      function onSkillContent(text) {
        skillState.fileContext = text;
        if (skillFileNameEl) skillFileNameEl.textContent = skillFileInput.files[0]?.name || '';
        if (skillFileStatus) skillFileStatus.style.display = 'flex';
        if (skillFileLabel)  skillFileLabel.classList.add('has-file');
        const span = document.getElementById('skill-file-upload-text');
        if (span) span.textContent = 'File loaded';
      }

      function handleSkillFile(file) {
        if (!file) return;
        const allowedExts = ['.txt', '.md', '.csv', '.json', '.pdf'];
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedExts.includes(ext)) { alert('Unsupported file type. Please upload .txt, .md, .csv, .json, or .pdf'); return; }

        if (ext === '.pdf') {
          if (typeof pdfjsLib === 'undefined') { alert('PDF support not loaded. Please refresh the page.'); return; }
          const reader = new FileReader();
          reader.onload = async e => {
            try {
              const typedArray = new Uint8Array(e.target.result);
              const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
              let fullText = '';
              for (let i = 1; i <= Math.min(pdf.numPages, 50); i++) {
                const page = await pdf.getPage(i);
                const tc = await page.getTextContent();
                fullText += tc.items.map(item => item.str).join(' ') + '\n';
              }
              onSkillContent(fullText);
            } catch (err) { alert('Could not read PDF: ' + err.message); }
          };
          reader.readAsArrayBuffer(file);
        } else {
          const reader = new FileReader();
          reader.onload = e => onSkillContent(e.target.result);
          reader.readAsText(file);
        }
      }

      skillFileInput.addEventListener('change', () => {
        if (skillFileInput.files[0]) handleSkillFile(skillFileInput.files[0]);
      });

      skillFileLabel?.addEventListener('dragover', e => { e.preventDefault(); skillFileLabel.classList.add('drag-over'); });
      skillFileLabel?.addEventListener('dragleave', () => skillFileLabel.classList.remove('drag-over'));
      skillFileLabel?.addEventListener('drop', e => {
        e.preventDefault();
        skillFileLabel.classList.remove('drag-over');
        if (e.dataTransfer.files[0]) handleSkillFile(e.dataTransfer.files[0]);
      });

      skillFileRemove?.addEventListener('click', () => {
        skillState.fileContext = '';
        skillFileInput.value = '';
        if (skillFileStatus) skillFileStatus.style.display = 'none';
        if (skillFileLabel)  skillFileLabel.classList.remove('has-file');
        const span = document.getElementById('skill-file-upload-text');
        if (span) span.textContent = 'Drop file here or click to browse';
      });
    })();

    document.getElementById('skill-task-next')?.addEventListener('click', () => {
      skillState.task    = document.getElementById('skill-task-ta')?.value || '';
      skillState.context = document.getElementById('skill-context-ta')?.value || '';
      // Show correct settings panel
      document.querySelectorAll('.skill-settings-panel').forEach(p => p.style.display = 'none');
      const panel = document.getElementById('settings-' + skillState.skill);
      if (panel) panel.style.display = 'block';
      nextSkillStep();
    });

    // Step 3 — settings
    // Thinking depth labels
    const thinkDepthSlider = document.getElementById('thinking-depth');
    const thinkDepthLabel  = document.getElementById('thinking-depth-label');
    const THINK_LABELS = ['Light', 'Medium', 'Deep'];
    thinkDepthSlider?.addEventListener('input', () => {
      if (thinkDepthLabel) thinkDepthLabel.textContent = THINK_LABELS[thinkDepthSlider.value] || '';
    });

    // Long-context docs label
    const lcDocsSlider = document.getElementById('lc-docs');
    const lcDocsLabel  = document.getElementById('lc-docs-label');
    lcDocsSlider?.addEventListener('input', () => { if (lcDocsLabel) lcDocsLabel.textContent = lcDocsSlider.value; });

    // Voice samples label
    const voiceSamplesSlider = document.getElementById('voice-samples');
    const voiceSamplesLabel  = document.getElementById('voice-samples-label');
    voiceSamplesSlider?.addEventListener('input', () => { if (voiceSamplesLabel) voiceSamplesLabel.textContent = voiceSamplesSlider.value; });

    // Accordion toggles
    document.querySelectorAll('.acc-head').forEach(btn => {
      btn.addEventListener('click', () => btn.closest('.accordion').classList.toggle('open'));
    });

    document.getElementById('skill-settings-next')?.addEventListener('click', () => {
      // Build summary
      const meta = SKILL_META[skillState.skill];
      const summaryEl = document.getElementById('skill-summary');
      if (summaryEl && meta) {
        summaryEl.innerHTML = [
          `<span style="color:var(--accent)">skill</span>     ${meta.name}`,
          `<span style="color:var(--accent)">task</span>      ${(skillState.task || '—').slice(0, 80)}${skillState.task.length > 80 ? '…' : ''}`,
          skillState.context ? `<span style="color:var(--accent)">context</span>   ${skillState.context.slice(0, 60)}…` : null,
          skillState.fileContext ? `<span style="color:var(--accent)">file</span>      ${document.getElementById('skill-file-name')?.textContent || 'uploaded'} (${(skillState.fileContext.length / 1024).toFixed(1)} KB)` : null,
        ].filter(Boolean).join('<br>');
      }
      nextSkillStep();
    });

    // Step 4 — generate
    document.getElementById('skill-generate-btn')?.addEventListener('click', () => {
      const prompt = buildSkillPrompt();
      typewriteSkillOutput(prompt);
    });

    function g(id) { return document.getElementById(id); }
    function checked(id) { return g(id)?.checked ?? false; }

    function buildSkillPrompt() {
      const task    = skillState.task || '[Describe your task here]';
      const context = skillState.context;
      const fileCtx = skillState.fileContext ? skillState.fileContext.slice(0, 3000) : '';
      const fullCtx = [context, fileCtx ? `\n\n[Uploaded file content]:\n${fileCtx}` : ''].filter(Boolean).join('');

      switch (skillState.skill) {

        case 'xml': {
          const parts = [];
          if (checked('xml-role'))        parts.push(`<role>\n[Describe the expert role and perspective you want Claude to adopt]\n</role>`);
          if (fullCtx || checked('xml-context')) parts.push(`<context>\n${fullCtx || '[Provide relevant background, constraints, and situational information]'}\n</context>`);
          parts.push(`<task>\n${task}\n</task>`);
          if (checked('xml-examples'))    parts.push(`<examples>\n[Provide 2-3 examples of ideal input/output pairs here]\n</examples>`);
          if (checked('xml-constraints')) parts.push(`<constraints>\n[List specific rules, limitations, or things to avoid]\n</constraints>`);
          if (checked('xml-format'))      parts.push(`<output_format>\n[Describe the structure, length, and format of the response]\n</output_format>`);
          return parts.join('\n\n');
        }

        case 'thinking': {
          const depth = parseInt(g('thinking-depth')?.value ?? '1', 10);
          const depthInstructions = [
            'Consider the key angles before answering.',
            'Explore multiple approaches and consider edge cases before committing to an answer.',
            'Think through this problem extensively. Consider multiple approaches, challenge your initial assumptions, work through implications step by step, and explore competing hypotheses before settling on an answer.',
          ][depth];
          const lines = [];
          lines.push(`Before answering, think through this problem carefully. ${depthInstructions}`);
          if (checked('thinking-challenge')) lines.push('Challenge your first instinct — ask yourself what assumptions it relies on and whether they hold.');
          if (checked('thinking-show'))      lines.push('Show your reasoning process before giving your final answer, labeled as [Reasoning] and [Answer].');
          if (fullCtx) lines.push(`\nContext: ${fullCtx}`);
          lines.push(`\n<task>\n${task}\n</task>`);
          return lines.join('\n');
        }

        case 'calibration': {
          const lines = [];
          if (fullCtx) lines.push(`Context: ${fullCtx}\n`);
          lines.push(task);
          lines.push('\n---\nWhen responding, apply the following calibration rules:');
          if (checked('cal-markers'))  lines.push('• For each factual claim, append a confidence marker: [high], [medium], or [low].');
          if (checked('cal-verify'))   lines.push('• Flag any claim that would benefit from external verification with [verify: suggested source type].');
          if (checked('cal-cutoff'))   lines.push('• Note if any information may be outdated due to your knowledge cutoff with [may be outdated].');
          lines.push('• Do not include information you cannot support with reasonable confidence.');
          return lines.join('\n');
        }

        case 'longcontext': {
          const numDocs = g('lc-docs')?.value || '3';
          const lines = [];
          lines.push(`I am providing ${numDocs} document${numDocs > 1 ? 's' : ''} for you to analyze. Read all of them in full before responding.`);
          if (checked('lc-crossref'))   lines.push('\nFor every conclusion you draw, reference the specific document name and section it comes from.');
          if (checked('lc-contradict')) lines.push('Actively identify and flag any contradictions or inconsistencies between documents.');
          if (fullCtx) lines.push(`\nContext: ${fullCtx}`);
          lines.push(`\n<task>\n${task}\n</task>`);
          lines.push('\n[Paste your documents below]');
          return lines.join('\n');
        }

        case 'persona': {
          const role = g('persona-role')?.value?.trim() || '[Define the expert persona — title, credentials, and specific experience]';
          const lines = [];
          lines.push(`<role>\nYou are ${role}.`);
          if (checked('persona-ref'))     lines.push('Draw on your direct experience and reference it naturally in your responses. Speak with the authority and nuance of a true expert in this field.');
          if (checked('persona-nobreak')) lines.push('Never say "as an AI" or break character. You are this expert. Maintain this persona throughout the entire conversation, even if challenged.');
          lines.push('</role>');
          if (fullCtx) lines.push(`\n<context>\n${fullCtx}\n</context>`);
          lines.push(`\n<task>\n${task}\n</task>`);
          return lines.join('\n');
        }

        case 'perspectives': {
          const lines = [];
          if (fullCtx) lines.push(`Context: ${fullCtx}\n`);
          lines.push(`Analyze the following question/topic from multiple distinct perspectives:\n\nTopic: ${task}`);
          lines.push('\n---');
          let perspNum = 1;
          if (checked('persp-for'))       lines.push(`${perspNum++}. The strongest case FOR — steelman the affirmative position completely.`);
          if (checked('persp-against'))   lines.push(`${perspNum++}. The strongest case AGAINST — steelman the opposition completely.`);
          if (checked('persp-skeptic'))   lines.push(`${perspNum++}. The skeptic's perspective — what a rigorous, impartial skeptic would challenge or question.`);
          if (checked('persp-evidence'))  lines.push(`${perspNum++}. What evidence would change this analysis — identify the specific data or findings that would shift the conclusion.`);
          if (checked('persp-synthesis')) lines.push(`\nAfter covering all perspectives, synthesize into a balanced, nuanced conclusion. Acknowledge genuine uncertainty where it exists.`);
          return lines.join('\n');
        }

        case 'voice': {
          const numSamples = g('voice-samples')?.value || '3';
          const analyzeItems = [];
          if (checked('voice-vocab'))  analyzeItems.push('vocabulary level, word choices, and register (formal/casual, technical/accessible)');
          if (checked('voice-rhythm')) analyzeItems.push('sentence rhythm — length patterns, pauses, and pacing');
          if (checked('voice-tone'))   analyzeItems.push('tonal register — the emotional warmth, authority level, and relationship to the reader');
          analyzeItems.push('how transitions and paragraph breaks are handled');
          analyzeItems.push('any distinctive stylistic signatures (repetition, rhetorical questions, sentence fragments, etc.)');
          const lines = [];
          lines.push(`Study the ${numSamples} writing sample${numSamples > 1 ? 's' : ''} below carefully. Identify the author's characteristic voice across these dimensions:\n`);
          analyzeItems.forEach((item, i) => lines.push(`${i + 1}. ${item}`));
          lines.push(`\nOnce you have analyzed the voice, write the following in the exact same style — match every dimension precisely:\n\n${task}`);
          lines.push('\n---\n[Paste writing samples below]\n\nSample 1:\n[paste here]');
          if (numSamples >= 2) lines.push('\nSample 2:\n[paste here]');
          if (numSamples >= 3) lines.push('\nSample 3:\n[paste here]');
          return lines.join('\n');
        }

        case 'code': {
          const reviewItems = [];
          if (checked('code-security'))     reviewItems.push('Security vulnerabilities — injection flaws, authentication issues, data exposure, insecure dependencies');
          if (checked('code-arch'))         reviewItems.push('Architecture anti-patterns — tight coupling, missing abstractions, violation of SOLID principles');
          if (checked('code-perf'))         reviewItems.push('Performance bottlenecks — N+1 queries, blocking operations, memory leaks, unnecessary computation');
          if (checked('code-abstractions')) reviewItems.push('Missing abstractions — repeated patterns that should be extracted into reusable components');
          const lines = [];
          lines.push('Review the codebase I\'m providing holistically — not just individual functions, but the full system.');
          if (fullCtx) lines.push(`\nContext: ${fullCtx}`);
          lines.push(`\nTask: ${task}`);
          if (reviewItems.length) {
            lines.push('\nYour review must cover:\n');
            reviewItems.forEach((item, i) => lines.push(`${i + 1}. ${item}`));
          }
          lines.push('\nFor each issue found:');
          if (checked('code-refs')) lines.push('- Reference the specific file and line number');
          lines.push('- Explain clearly why it is a problem');
          lines.push('- Provide a concrete, actionable fix');
          lines.push('\nPrioritize by impact: Critical → High → Medium → Low. Do not summarize issues vaguely — be specific.');
          return lines.join('\n');
        }

        case 'selfcritique': {
          const criteriaItems = [];
          if (checked('sc-clarity'))      criteriaItems.push('clarity — is every sentence unambiguous and easy to follow?');
          if (checked('sc-completeness')) criteriaItems.push('completeness — are there gaps, missing steps, or unexplored angles?');
          if (checked('sc-accuracy'))     criteriaItems.push('accuracy — are there any claims that could be wrong or overstated?');
          if (checked('sc-action'))       criteriaItems.push('actionability — are recommendations specific and immediately implementable?');
          const showLabels = checked('sc-labels');
          const lines = [];
          if (fullCtx) lines.push(`Context: ${fullCtx}\n`);
          lines.push(`Complete this task in three phases:\n\nTask: ${task}`);
          lines.push(`\n${showLabels ? '---\n[DRAFT]\n' : ''}First, write your initial response.`);
          if (criteriaItems.length) {
            lines.push(`\n${showLabels ? '[CRITIQUE]\n' : ''}Then, critically evaluate your draft. For each of the following criteria, identify specific weaknesses:\n`);
            criteriaItems.forEach((c, i) => lines.push(`${i + 1}. ${c}`));
          } else {
            lines.push(`\n${showLabels ? '[CRITIQUE]\n' : ''}Then, critically evaluate your draft. What is weak, unclear, or incomplete?`);
          }
          lines.push(`\n${showLabels ? '[REVISED]\n' : ''}Finally, produce an improved version that directly addresses every point in your critique. The revised version should be meaningfully better — not cosmetically different.`);
          return lines.join('\n');
        }

        case 'citation': {
          const rules = [];
          if (checked('cit-quote'))      rules.push('Quote the specific passage that supports each factual claim.');
          if (checked('cit-source'))     rules.push('Cite the document name and section for every claim.');
          if (checked('cit-gaps'))       rules.push('If the documents do not address something, state explicitly: "The provided documents do not cover this."');
          if (checked('cit-nooutside'))  rules.push('Do not draw on knowledge from outside the provided documents — base every answer solely on the provided material.');
          const lines = [];
          lines.push('<instructions>');
          lines.push('Answer using ONLY information from the documents I am providing below.');
          if (rules.length) {
            lines.push('\nStrict rules:');
            rules.forEach((r, i) => lines.push(`${i + 1}. ${r}`));
          }
          lines.push('</instructions>');
          if (fullCtx) lines.push(`\n<context>\n${fullCtx}\n</context>`);
          lines.push(`\n<task>\n${task}\n</task>`);
          lines.push('\n[Paste your documents below]');
          return lines.join('\n');
        }

        default:
          return '<!-- Select a skill and configure it to generate your prompt -->';
      }
    }

    function typewriteSkillOutput(text) {
      if (!skillOutputBody) return;
      skillOutputBody.innerHTML = '';
      let i = 0;
      const speed = Math.max(6, Math.min(22, Math.floor(5000 / text.length)));
      function tick() {
        if (i >= text.length) {
          const cur = document.createElement('span');
          cur.className = 't-cursor';
          skillOutputBody.appendChild(cur);
          skillSyntaxHighlight();
          return;
        }
        skillOutputBody.textContent += text[i];
        i++;
        setTimeout(tick, speed);
      }
      tick();
      if (typeof gsap !== 'undefined') {
        gsap.fromTo(skillOutputBody.closest('.output-panel'),
          { borderColor: 'var(--grey-700)' },
          { borderColor: 'var(--accent)', duration: 0.4, yoyo: true, repeat: 1 }
        );
      }
    }

    function skillSyntaxHighlight() {
      if (!skillOutputBody) return;
      const raw = skillOutputBody.textContent;
      skillOutputBody.innerHTML = raw
        .replace(/(&lt;|<)(\/?)([a-z_]+)(&gt;|>)/g, (_m, _o, slash, tag) =>
          `<span class="out-tag">&lt;${slash}${tag}&gt;</span>`)
        .replace(/(<!--[\s\S]*?-->)/g, '<span class="out-comment">$1</span>');
    }

    document.getElementById('skill-copy-btn')?.addEventListener('click', () => {
      const text = skillOutputBody?.textContent || '';
      if (!text.trim() || text.includes('Select a skill')) return;
      navigator.clipboard.writeText(text).then(() => {
        const btn = document.getElementById('skill-copy-btn');
        if (btn) { btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = 'Copy'; }, 2000); }
      });
    });

    document.getElementById('skill-reset-btn')?.addEventListener('click', () => {
      if (skillOutputBody) skillOutputBody.innerHTML = '<div class="out-placeholder">Select a skill and configure it,<br>then click Generate.</div>';
    });

    updateSkillProgress();
  }

  /* ════════════════════════════════════════════════════════
     LEARN PAGE — sidebar active on scroll
  ════════════════════════════════════════════════════════ */
  if (PAGE.isLearn) {
    (function learnNav() {
      const links   = document.querySelectorAll('.sidebar-link[href^="#"]');
      const modules = document.querySelectorAll('.learn-module[id]');
      if (!links.length || !modules.length) return;

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            links.forEach(l => l.classList.remove('active'));
            const link = document.querySelector(`.sidebar-link[href="#${entry.target.id}"]`);
            if (link) link.classList.add('active');
          }
        });
      }, { rootMargin: '-20% 0px -60% 0px' });

      modules.forEach(m => observer.observe(m));
    })();
  }

  /* ════════════════════════════════════════════════════════
     GSAP SCROLL REVEALS (all pages)
  ════════════════════════════════════════════════════════ */
  (function scrollRevealBatch() {
    if (typeof gsap === 'undefined') return;
    ScrollTrigger.batch('.reveal', {
      start: 'top 90%',
      onEnter: batch => gsap.to(batch, {
        opacity: 1,
        y: 0,
        stagger: 0.07,
        duration: 0.65,
        ease: 'power3.out',
      }),
    });
  })();

})();
