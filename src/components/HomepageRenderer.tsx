import { useEffect, useState } from "react";
import homepageContentUrl from "@/assets/homepage-content.html?url";
import HomepageInitial from "./HomepageInitial";

const HomepageRenderer = () => {
  const [homepageMarkup, setHomepageMarkup] = useState<string | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadHomepageMarkup = async () => {
      const response = await fetch(homepageContentUrl);
      if (!response.ok) {
        throw new Error(`Homepage content request failed with status ${response.status}`);
      }

      const markup = await response.text();
      if (!markup.trim()) {
        throw new Error("Homepage content response was empty");
      }

      if (active) setHomepageMarkup(markup);
    };

    void loadHomepageMarkup().catch((error: unknown) => {
      if (!active) return;
      console.error("Failed to load homepage content", error);
      setHasLoadError(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!homepageMarkup) return;

    const menuButton = document.querySelector<HTMLButtonElement>(".menu-btn");
    const navigation = document.getElementById("nav");
    const reviewsTrack = document.getElementById("google-reviews-track");
    const previousReviewsButton = document.querySelector<HTMLButtonElement>("[data-reviews-previous]");
    const nextReviewsButton = document.querySelector<HTMLButtonElement>("[data-reviews-next]");
    const tabCleanups = Array.from(document.querySelectorAll<HTMLElement>("[data-tabs]")).flatMap((tabGroup) => {
      const tabs = Array.from(tabGroup.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
      const selectTab = (selectedTab: HTMLButtonElement, moveFocus = false) => {
        tabs.forEach((tab) => {
          const isSelected = tab === selectedTab;
          tab.setAttribute("aria-selected", String(isSelected));
          tab.tabIndex = isSelected ? 0 : -1;
          const panelId = tab.getAttribute("aria-controls");
          const panel = panelId ? document.getElementById(panelId) : null;
          panel?.toggleAttribute("hidden", !isSelected);
        });

        if (moveFocus) selectedTab.focus();
      };
      const cleanups = tabs.map((tab) => {
        const handleClick = () => selectTab(tab);
        const handleKeyDown = (event: KeyboardEvent) => {
          const currentIndex = tabs.indexOf(tab);
          let nextIndex: number;

          switch (event.key) {
            case "ArrowRight":
              nextIndex = (currentIndex + 1) % tabs.length;
              break;
            case "ArrowLeft":
              nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
              break;
            case "Home":
              nextIndex = 0;
              break;
            case "End":
              nextIndex = tabs.length - 1;
              break;
            default:
              return;
          }

          event.preventDefault();
          selectTab(tabs[nextIndex], true);
        };

        tab.addEventListener("click", handleClick);
        tab.addEventListener("keydown", handleKeyDown);
        return () => {
          tab.removeEventListener("click", handleClick);
          tab.removeEventListener("keydown", handleKeyDown);
        };
      });

      return cleanups;
    });
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const closeMenu = () => {
      navigation?.classList.remove("open");
      menuButton?.setAttribute("aria-expanded", "false");
    };

    const updateReviewControls = () => {
      if (!reviewsTrack || !previousReviewsButton || !nextReviewsButton) return;

      const maxScrollLeft = reviewsTrack.scrollWidth - reviewsTrack.clientWidth;
      previousReviewsButton.disabled = reviewsTrack.scrollLeft <= 1;
      nextReviewsButton.disabled = reviewsTrack.scrollLeft >= maxScrollLeft - 1;
    };

    const scrollReviews = (direction: -1 | 1) => {
      if (!reviewsTrack) return;
      reviewsTrack.scrollBy({
        left: direction * reviewsTrack.clientWidth,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };
    const showPreviousReviews = () => scrollReviews(-1);
    const showNextReviews = () => scrollReviews(1);

    const toggleMenu = () => {
      const isOpen = navigation?.classList.toggle("open") ?? false;
      menuButton?.setAttribute("aria-expanded", String(isOpen));
    };

    menuButton?.addEventListener("click", toggleMenu);
    navigation?.addEventListener("click", closeMenu);
    previousReviewsButton?.addEventListener("click", showPreviousReviews);
    nextReviewsButton?.addEventListener("click", showNextReviews);
    reviewsTrack?.addEventListener("scroll", updateReviewControls, { passive: true });
    window.addEventListener("resize", updateReviewControls);
    updateReviewControls();

    const revealTargets = document.querySelectorAll<HTMLElement>(
      ".quick .wrap > *, .section-head, .grid-4 > *, .steps > *, .reviews > *, .reasons > *, .benefits-grid > *, .testimonial-grid > *, .areas .wrap > *, .commercial .wrap > *, .why .wrap > *, .guide .wrap > *, .guide .wrap > .panel, .contact .wrap > *, .faq-list > *, .footer-contact > *",
    );

    revealTargets.forEach((target, index) => {
      if (target.parentElement?.classList.contains("grid-4") ||
          target.parentElement?.classList.contains("steps") ||
          target.parentElement?.classList.contains("benefits-grid") ||
          target.parentElement?.classList.contains("testimonial-grid") ||
          target.parentElement?.classList.contains("faq-list")) {
        target.style.setProperty("--reveal-delay", `${(Array.from(target.parentElement.children).indexOf(target) % 4) * 90}ms`);
      } else {
        target.style.setProperty("--reveal-delay", `${Math.min(index % 3, 2) * 70}ms`);
      }
      target.classList.add("reveal");

      if (target.classList.contains("frame")) {
        target.classList.add("reveal-right");
      }
    });

    const revealObserver = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? null
      : new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px" });

    if (revealObserver) {
      revealTargets.forEach((target) => revealObserver.observe(target));
    } else {
      revealTargets.forEach((target) => target.classList.add("is-visible"));
    }

    const scrollProgress = document.createElement("div");
    scrollProgress.className = "scroll-progress";
    scrollProgress.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrollProgress);

    let scrollFrame = 0;
    const updateScrollEffects = () => {
      scrollFrame = 0;
      if (prefersReducedMotion) return;

      const scrollTop = window.scrollY;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
      scrollProgress.style.setProperty("--scroll-progress", String(progress));

      const hero = document.querySelector<HTMLElement>(".hero");
      if (hero) {
        const heroRect = hero.getBoundingClientRect();
        if (heroRect.bottom > 0 && heroRect.top < window.innerHeight) {
          const offset = Math.min(28, Math.max(-28, scrollTop * 0.08));
          hero.style.setProperty("--hero-offset", `${offset}px`);
        }
      }
    };

    const handleScroll = () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScrollEffects);
    };

    if (!prefersReducedMotion) {
      updateScrollEffects();
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleScroll);
    }

    const formCleanups = Array.from(document.querySelectorAll<HTMLFormElement>("form[data-form]")).map((form) => {
      const handleSubmit = (event: SubmitEvent) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(form).entries());
        const name = String(values.name ?? "").trim();
        const phone = String(values.phone ?? "").trim();
        const message = form.querySelector<HTMLElement>(".form-msg");

        if (!name || !phone) {
          if (message) message.textContent = "Please add your name and phone number so we can call you back.";
          return;
        }

        const emailBody = [
          `Name: ${name}`,
          `Phone: ${phone}`,
          values.email ? `Email: ${values.email}` : "",
          values.suburb ? `Suburb: ${values.suburb}` : "",
          values.service ? `Service: ${values.service}` : "",
          values.message ? `\n${values.message}` : "",
        ].filter(Boolean).join("\n");
        const subject = `Quote request: ${values.service || "Air conditioning"}${values.suburb ? ` (${values.suburb})` : ""}`;
        window.location.href = `mailto:aircooldynamics@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
      };

      form.addEventListener("submit", handleSubmit);
      return () => form.removeEventListener("submit", handleSubmit);
    });

    return () => {
      menuButton?.removeEventListener("click", toggleMenu);
      navigation?.removeEventListener("click", closeMenu);
      previousReviewsButton?.removeEventListener("click", showPreviousReviews);
      nextReviewsButton?.removeEventListener("click", showNextReviews);
      tabCleanups.forEach((cleanup) => cleanup());
      reviewsTrack?.removeEventListener("scroll", updateReviewControls);
      window.removeEventListener("resize", updateReviewControls);
      revealObserver?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      scrollProgress.remove();
      formCleanups.forEach((cleanup) => cleanup());
    };
  }, [homepageMarkup]);

  return homepageMarkup
    ? <div dangerouslySetInnerHTML={{ __html: homepageMarkup }} />
    : <HomepageInitial showLoadError={hasLoadError} />;
};

export default HomepageRenderer;
