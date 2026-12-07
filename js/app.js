(function () {
  "use strict";

  var PHONE = "917044723668";
  var EMAIL = "samaptisd@gmail.com";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  function wa(msg) {
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg);
  }
  function mail(subject, body) {
    return "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var ctaEmail = document.getElementById("ctaEmail");
  if (ctaEmail) {
    ctaEmail.href = mail(
      "Project inquiry — Samapti Dikshit",
      "Hi Samapti,\n\nI found your portfolio and would like to discuss a project.\n\nWhat I need help with:\n\nTimeline:\n\nThanks!"
    );
  }
  var ctaWhatsapp = document.getElementById("ctaWhatsapp");
  if (ctaWhatsapp) {
    ctaWhatsapp.href = wa("Hi Samapti, I found your portfolio and would like to discuss a project.");
  }

  document.querySelectorAll(".service").forEach(function (card) {
    var service = card.getAttribute("data-service") || "your services";
    var waLink = card.querySelector(".svc-wa");
    var mailLink = card.querySelector(".svc-mail");
    if (waLink) {
      waLink.href = wa('Hi Samapti, I am interested in your "' + service + '" service. Can we discuss my project?');
    }
    if (mailLink) {
      mailLink.href = mail(
        "Service inquiry — " + service,
        'Hi Samapti,\n\nI am interested in your "' + service + '" service.\n\nAbout my project:\n\n\nTimeline:\n\nThanks!'
      );
    }
  });

  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  reveals.forEach(function (el) {
    var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
      return c.hasAttribute("data-reveal");
    });
    if (siblings.length > 1) el.style.setProperty("--i", String(siblings.indexOf(el)));
  });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("in");
    });
  }

  var skillsTrack = document.getElementById("skillsCardsTrack");
  if (skillsTrack) {
    var skillsRun = skillsTrack.querySelector(".skills-cards-run");
    if (skillsRun) {
      var skillsClone = skillsRun.cloneNode(true);
      skillsClone.setAttribute("aria-hidden", "true");
      skillsTrack.appendChild(skillsClone);
    }
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll(".count"));
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count") || "0");
    var suffix = el.getAttribute("data-suffix") || "";
    if (reducedMotion) {
      el.textContent = String(target) + suffix;
      return;
    }
    var duration = 1600;
    var start = null;
    function step(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = String(target) + suffix;
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (c) {
        counterObserver.observe(c);
      });
    } else {
      counters.forEach(runCounter);
    }
  }

  var roleEl = document.getElementById("roleText");
  if (roleEl) {
    var roles = [
      "Digital Transformation Consultant",
      "Data & Process Automation Expert",
      "AI Application Developer",
      "BI & Analytics Specialist",
      "Project & Process Manager"
    ];
    if (reducedMotion) {
      roleEl.textContent = roles[0];
    } else {
      var ri = 0;
      var ci = 0;
      var deleting = false;
      roleEl.textContent = "";
      var type = function () {
        var word = roles[ri];
        if (!deleting) {
          ci++;
          roleEl.textContent = word.slice(0, ci);
          if (ci === word.length) {
            deleting = true;
            setTimeout(type, 1600);
            return;
          }
        } else {
          ci--;
          roleEl.textContent = word.slice(0, ci);
          if (ci === 0) {
            deleting = false;
            ri = (ri + 1) % roles.length;
          }
        }
        setTimeout(type, deleting ? 40 : 75);
      };
      setTimeout(type, 400);
    }
  }

  var canvas = document.getElementById("neuralCanvas");
  if (canvas && canvas.getContext && !reducedMotion) {
    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var stars = [];
    var raf = null;
    var pointer = { x: 0, y: 0 };

    var makeStars = function () {
      var count = Math.min(340, Math.max(90, Math.floor((width * height) / 4200)));
      stars = [];
      for (var i = 0; i < count; i++) {
        var depth = Math.random();
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.4 + Math.random() * (depth > 0.8 ? 1.9 : 0.9),
          a: 0.25 + Math.random() * 0.6,
          tw: 0.4 + Math.random() * 1.9,
          ph: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.06,
          vy: (Math.random() - 0.5) * 0.06,
          depth: depth,
          color: depth > 0.78 ? "205,190,255" : depth > 0.42 ? "160,180,255" : "255,255,255"
        });
      }
    };

    var resize = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pointer.x = width / 2;
      pointer.y = height / 2;
      makeStars();
    };

    var draw = function (now) {
      ctx.clearRect(0, 0, width, height);
      var t = now * 0.001;
      var px = width > 0 ? ((pointer.x - width / 2) / width) * 18 : 0;
      var py = height > 0 ? ((pointer.y - height / 2) / height) * 18 : 0;

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -2) s.x = width + 2;
        else if (s.x > width + 2) s.x = -2;
        if (s.y < -2) s.y = height + 2;
        else if (s.y > height + 2) s.y = -2;

        var alpha = s.a * (0.55 + 0.45 * Math.sin(t * s.tw + s.ph));
        var ox = px * s.depth;
        var oy = py * s.depth;
        if (s.r > 1.5) {
          ctx.shadowBlur = 12;
          ctx.shadowColor = "rgba(" + s.color + ",0.9)";
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.fillStyle = "rgba(" + s.color + "," + alpha.toFixed(3) + ")";
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    };

    var start = function () {
      if (raf === null) raf = requestAnimationFrame(draw);
    };
    var stop = function () {
      if (raf !== null) {
        cancelAnimationFrame(raf);
        raf = null;
      }
    };

    resize();
    start();

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 180);
    });
    window.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    window.addEventListener("mouseout", function () {
      pointer.x = width / 2;
      pointer.y = height / 2;
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { threshold: 0 }
      ).observe(canvas);
    }
  }

  if (finePointer && !reducedMotion) {
    document.querySelectorAll(".tilt").forEach(function (el) {
      var rect = null;
      var max = 7;
      el.addEventListener("pointerenter", function () {
        rect = el.getBoundingClientRect();
        el.style.transition = "transform .12s ease-out";
      });
      el.addEventListener("pointermove", function (e) {
        if (el.hasAttribute("data-reveal") && !el.classList.contains("in")) return;
        if (!rect) rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform =
          "perspective(900px) rotateX(" + (-py * max).toFixed(2) + "deg) rotateY(" + (px * max).toFixed(2) + "deg) translateY(-4px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .45s ease-out";
        el.style.transform = "";
        rect = null;
      });
    });

    document.querySelectorAll(".spotlight").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", ((e.clientX - rect.left) / rect.width) * 100 + "%");
        el.style.setProperty("--my", ((e.clientY - rect.top) / rect.height) * 100 + "%");
      });
    });
  }

  var heroEl = document.querySelector(".hero");
  var heroPortrait = document.querySelector(".hero-portrait-wrap");
  var heroInfoEl = document.querySelector(".hero-info");
  var heroParallaxQueued = false;

  if (heroEl && !reducedMotion) {
    for (var sparkIndex = 0; sparkIndex < 14; sparkIndex++) {
      var spark = document.createElement("span");
      spark.className = "hero-spark";
      spark.setAttribute("aria-hidden", "true");
      spark.style.left = (Math.random() * 100).toFixed(2) + "%";
      spark.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(1) + "px");
      spark.style.setProperty("--dur", (7 + Math.random() * 7).toFixed(2) + "s");
      spark.style.setProperty("--delay", (-Math.random() * 7).toFixed(2) + "s");
      spark.style.setProperty("--size", (2 + Math.random() * 3).toFixed(1) + "px");
      heroEl.appendChild(spark);
    }
  }

  function heroParallax() {
    if (!heroEl || reducedMotion) return;
    var rect = heroEl.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.bottom <= 0 || rect.top >= vh) return;
    var progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
    if (heroPortrait) {
      var portraitScale = 1 + progress * 0.05;
      heroPortrait.style.transform =
        "translate3d(0," + (progress * 54).toFixed(1) + "px,0) scale(" + portraitScale.toFixed(3) + ")";
    }
    if (heroInfoEl) {
      var wipe = Math.min(Math.max((progress - 0.4) / 0.6, 0), 1);
      if (wipe > 0) {
        heroInfoEl.style.clipPath = "inset(0 0 " + (wipe * 100).toFixed(1) + "% 0)";
        heroInfoEl.style.opacity = (1 - wipe * 0.4).toFixed(2);
      } else {
        heroInfoEl.style.clipPath = "";
        heroInfoEl.style.opacity = "";
      }
      heroInfoEl.style.transform = "translate3d(0," + (progress * -16).toFixed(1) + "px,0)";
    }
  }

  function requestHeroParallax() {
    if (heroParallaxQueued || reducedMotion) return;
    heroParallaxQueued = true;
    requestAnimationFrame(function () {
      heroParallax();
      heroParallaxQueued = false;
    });
  }

  var nav = document.getElementById("nav");
  var scrollBar = document.getElementById("scrollBar");
  var toTop = document.getElementById("toTop");

  function onScroll() {
    var st = window.pageYOffset || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("scrolled", st > 30);
    if (toTop) toTop.classList.toggle("show", st > 600);
    if (scrollBar) {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.min((st / docH) * 100, 100) : 0;
      scrollBar.style.width = pct + "%";
    }
    requestHeroParallax();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  function closeMenu() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove("open");
    navToggle.classList.remove("active");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.classList.toggle("active", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var sectionMap = new Map();
  navAnchors.forEach(function (a) {
    var href = a.getAttribute("href");
    if (href && href.charAt(0) === "#") {
      var section = document.querySelector(href);
      if (section) sectionMap.set(section, a);
    }
  });
  if (sectionMap.size && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navAnchors.forEach(function (a) {
              a.classList.remove("active");
            });
            var active = sectionMap.get(entry.target);
            if (active) active.classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sectionMap.forEach(function (link, section) {
      spy.observe(section);
    });
  }
})();
