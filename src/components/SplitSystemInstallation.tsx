import { useEffect, useRef, useState } from "react";
import splitSystemContentUrl from "@/assets/split-system-installation-content.html?url";
import Seo from "./Seo";

const pagePath = "/services/split-type-air-conditioning";
const serviceImage = "https://aircooldynamics.com.au/images/split-system-air-conditioning-units.webp";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const jobLabels: Record<string, string> = {
  new_installation: "New installation",
  replacement: "Replacement",
  servicing: "Servicing",
  repair: "Repair",
};

const SplitSystemInstallation = () => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [pageMarkup, setPageMarkup] = useState<string | null>(null);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    let schemaScript: HTMLScriptElement | null = null;

    const loadMarkup = async () => {
      const response = await fetch(splitSystemContentUrl);
      if (!response.ok) {
        throw new Error(`Split system content request failed with status ${response.status}`);
      }

      const html = await response.text();
      if (!html.trim()) {
        throw new Error("Split system content response was empty");
      }

      const pageDocument = new DOMParser().parseFromString(html, "text/html");
      const styles = Array.from(pageDocument.head.querySelectorAll("style"))
        .map((style) => style.outerHTML)
        .join("");
      pageDocument.body.querySelectorAll("script").forEach((script) => script.remove());

      if (active) {
        setPageMarkup(`${styles}${pageDocument.body.innerHTML}`);

        const sourceSchema = pageDocument.head.querySelector<HTMLScriptElement>(
          'script[type="application/ld+json"]',
        );
        if (sourceSchema?.textContent) {
          schemaScript = document.createElement("script");
          schemaScript.type = "application/ld+json";
          schemaScript.dataset.splitSystemSchema = "true";
          schemaScript.textContent = sourceSchema.textContent;
          document.head.appendChild(schemaScript);
        }
      }
    };

    void loadMarkup().catch((error: unknown) => {
      if (!active) return;
      console.error("Failed to load split system content", error);
      setHasLoadError(true);
    });

    return () => {
      active = false;
      schemaScript?.remove();
    };
  }, []);

  useEffect(() => {
    const root = contentRef.current;
    if (!root || !pageMarkup) return;

    const form = root.querySelector<HTMLFormElement>("#quote-form");
    const submitButton = root.querySelector<HTMLButtonElement>("#qf-submit");
    const successMessage = root.querySelector<HTMLElement>("#qf-ok");
    const failureMessage = root.querySelector<HTMLElement>("#qf-bad");
    const jobHint = root.querySelector<HTMLElement>("#qf-job-hint");
    const mobileBar = root.querySelector<HTMLElement>("#mbar");
    const quoteSection = root.querySelector<HTMLElement>("#quote");
    if (!form || !submitButton || !successMessage || !failureMessage || !jobHint) {
      throw new Error("Split system quote form markup is incomplete");
    }

    let sending = false;
    const showJobHint = () => {
      const selectedJob = form.querySelector<HTMLInputElement>('input[name="job_type"]:checked')?.value;
      jobHint.hidden = selectedJob !== "servicing" && selectedJob !== "repair";
    };

    const handleQuoteLinkClick = (event: Event) => {
      const link = event.currentTarget as HTMLAnchorElement;
      const job = link.dataset.job;
      if (!job || form.querySelector('input[name="job_type"]:checked')) return;
      const radio = form.querySelector<HTMLInputElement>(`input[name="job_type"][value="${job}"]`);
      if (radio) {
        radio.checked = true;
        showJobHint();
      }
    };

    const setFieldError = (id: string, hasError: boolean) => {
      const error = root.querySelector<HTMLElement>(`#${id}`);
      if (!error) return;

      error.hidden = !hasError;
      const input = error.closest(".field")?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        "input:not([type=radio]), textarea",
      );
      if (!input) return;

      input.setAttribute("aria-invalid", String(hasError));
      if (hasError) input.setAttribute("aria-describedby", id);
      else input.removeAttribute("aria-describedby");
    };

    const handleSubmit = async (event: SubmitEvent) => {
      event.preventDefault();
      if (sending) return;

      successMessage.hidden = true;
      failureMessage.hidden = true;

      const value = (name: string) => {
        const field = form.elements.namedItem(name);
        return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
          ? field.value.trim()
          : "";
      };
      const job = form.querySelector<HTMLInputElement>('input[name="job_type"]:checked')?.value ?? "";
      const email = value("email");
      const checks: Array<[string, boolean]> = [
        ["qf-name-err", !value("name")],
        ["qf-phone-err", value("phone").replace(/[^0-9]/g, "").length < 8],
        ["qf-suburb-err", !value("suburb")],
        ["qf-email-err", email !== "" && !emailPattern.test(email)],
      ];

      checks.forEach(([id, hasError]) => setFieldError(id, hasError));
      const jobError = root.querySelector<HTMLElement>("#qf-job-err");
      if (jobError) jobError.hidden = Boolean(job);

      const firstError = checks.find(([, hasError]) => hasError);
      if (firstError || !job) {
        const target = firstError
          ? root.querySelector<HTMLElement>(`#${firstError[0]}`)?.closest(".field")
              ?.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")
          : form.querySelector<HTMLInputElement>('input[name="job_type"]');
        target?.focus();
        return;
      }

      if (value("company")) return;

      const message = [
        `Job type: ${jobLabels[job]}`,
        `Source: Split system page (${pagePath})`,
        `Details: ${value("details") || "None provided"}`,
      ].join("\n");

      sending = true;
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";

      try {
        const response = await fetch("https://aircool-backend.vercel.app/api/send-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: value("name"),
            email,
            phone: value("phone"),
            city: value("suburb"),
            message,
          }),
        });

        const responseText = await response.text();
        if (responseText) {
          let responseData: unknown;
          try {
            responseData = JSON.parse(responseText);
          } catch (error) {
            if (!(error instanceof SyntaxError)) throw error;
            responseData = null;
          }
          if (
            typeof responseData === "object" &&
            responseData !== null &&
            "success" in responseData &&
            responseData.success === false
          ) {
            throw new Error(`Quote request failed with status ${response.status}`);
          }
        }
        if (!response.ok) {
          throw new Error(`Quote request failed with status ${response.status}`);
        }

        form.querySelectorAll<HTMLElement>(".field, button, .formnote").forEach((element) => {
          element.hidden = true;
        });
        successMessage.hidden = false;
        successMessage.focus();

        if (typeof window.gtag === "function") {
          window.gtag("event", "generate_lead", {
            form_id: "split_system_quote",
            job_type: job,
            page_path: pagePath,
          });
        }
      } catch (error) {
        console.error("Failed to submit split system quote request", error);
        failureMessage.hidden = false;
        failureMessage.focus();
        submitButton.disabled = false;
        submitButton.textContent = "Request a callback";
        sending = false;
      }
    };

    const quoteLinks = root.querySelectorAll<HTMLAnchorElement>('a[href="#quote"][data-job]');
    const jobRadios = form.querySelectorAll<HTMLInputElement>('input[name="job_type"]');
    const handleFocusIn = () => mobileBar?.classList.add("away");
    const barObserver =
      mobileBar && quoteSection && "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
            entries.forEach((entry) => mobileBar.classList.toggle("away", entry.isIntersecting));
          }, { threshold: 0.05 })
        : null;

    quoteLinks.forEach((link) => link.addEventListener("click", handleQuoteLinkClick));
    jobRadios.forEach((radio) => radio.addEventListener("change", showJobHint));
    form.addEventListener("submit", handleSubmit);
    form.addEventListener("focusin", handleFocusIn);
    if (barObserver && quoteSection) barObserver.observe(quoteSection);

    return () => {
      quoteLinks.forEach((link) => link.removeEventListener("click", handleQuoteLinkClick));
      jobRadios.forEach((radio) => radio.removeEventListener("change", showJobHint));
      form.removeEventListener("submit", handleSubmit);
      form.removeEventListener("focusin", handleFocusIn);
      barObserver?.disconnect();
    };
  }, [pageMarkup]);

  return (
    <>
      <Seo
        title="Split System Installation Adelaide | Air Cool Dynamics"
        description="Split system installation, replacement, servicing and repairs across Adelaide. Contact Air Cool Dynamics for an installation quote. Call 1300 019 568."
        path={pagePath}
        type="Service"
        serviceName="Split System Air Conditioning Installation"
        includeSchema={false}
        image={serviceImage}
      />
      {pageMarkup ? (
        <div ref={contentRef} dangerouslySetInnerHTML={{ __html: pageMarkup }} />
      ) : hasLoadError ? (
        <main role="alert" className="min-h-screen p-8 text-center">
          <h1>Split system information is unavailable right now.</h1>
          <p>Please call <a href="tel:+611300019568">1300 019 568</a> for assistance.</p>
        </main>
      ) : (
        <main aria-label="Loading split system information" className="min-h-screen" />
      )}
    </>
  );
};

export default SplitSystemInstallation;
