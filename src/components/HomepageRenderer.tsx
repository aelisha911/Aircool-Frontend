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
        behavior: "auto",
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
      formCleanups.forEach((cleanup) => cleanup());
    };
  }, [homepageMarkup]);

  return homepageMarkup
    ? <div dangerouslySetInnerHTML={{ __html: homepageMarkup }} />
    : <HomepageInitial showLoadError={hasLoadError} />;
};

export default HomepageRenderer;
