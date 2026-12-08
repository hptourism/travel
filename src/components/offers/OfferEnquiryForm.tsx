"use client";

import { FormEvent, useState } from "react";
import { TrackLink } from "@/components/analytics/TrackLink";
import type { GroupOffer } from "@/data/offers";
import { gtmEvents, trackGtmEvent } from "@/lib/gtm";
import { formatInr } from "@/lib/format";
import { site, whatsappLink } from "@/lib/site";
import { buttonClass } from "@/lib/styles";

const fieldClass =
  "w-full min-w-0 rounded-xl border border-line bg-white px-2.5 py-2.5 text-base text-ink outline-none ring-forest/30 placeholder:text-muted/70 focus:ring-2 sm:px-3.5 sm:py-3";
const labelClass =
  "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted sm:mb-1.5 sm:text-xs";

export function OfferEnquiryForm({ offer }: { offer: GroupOffer }) {
  const [travellerType, setTravellerType] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [sentWithoutCollegeId, setSentWithoutCollegeId] = useState(false);
  const isStudent = travellerType === "student";
  const isNonStudent = travellerType === "non-student";
  const studentPrice = offer.prices.find((price) => price.id === "student");
  const nonStudentPrice = offer.prices.find((price) => price.id === "general");
  const whatsapp = whatsappLink(
    `Hello, I would like to book ${offer.title} (${offer.dates}).`,
  );

  function resetForm() {
    setTravellerType("");
    setStatus("idle");
    setError("");
    setSentWithoutCollegeId(false);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const travellerTypeValue = String(data.get("travellerType") ?? "");
    const studentEnquiry = travellerTypeValue === "student";
    const college = String(data.get("college") ?? "").trim();
    const collegeId = String(data.get("collegeId") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (travellerTypeValue !== "student" && travellerTypeValue !== "non-student") {
      setStatus("error");
      setError("Select student or non-student.");
      return;
    }
    if (studentEnquiry && college.length < 2) {
      setStatus("error");
      setError("Enter the college name.");
      return;
    }
    const details = [
      `${offer.title}. ${offer.dates}. ${offer.pickup}. Travel by ${offer.vehicle.toLowerCase()}.`,
      `Traveller: ${studentEnquiry ? "Student" : "Non-student"}`,
      studentEnquiry ? `College: ${college}` : "College: not required",
      studentEnquiry
        ? collegeId
          ? `College ID: ${collegeId}`
          : "College ID: not provided (mandatory and required for the student rate)"
        : "College ID: not required (non-student rate)",
      message ? `Note: ${message}` : "Note: not added",
    ].join("\n");

    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: "",
          startingFrom: "Delhi",
          packageName: offer.title,
          travellers: studentEnquiry ? "Student" : "Non-student",
          dates: offer.dates,
          details,
          college: studentEnquiry ? college : "",
          collegeId: studentEnquiry ? collegeId : "",
          company: String(data.get("company") ?? ""),
          page: window.location.pathname,
          source: `Offer page · ${offer.title}`,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.ok) {
        setStatus("error");
        setError(payload?.error || "Something went wrong. Please try again.");
        return;
      }

      const [firstName = "", ...restName] = name.split(/\s+/);
      form.reset();
      setTravellerType("");
      setSentWithoutCollegeId(studentEnquiry && !collegeId);
      setStatus("success");
      trackGtmEvent(gtmEvents.formSubmit, {
        location: `Offer page · ${offer.title}`,
        user_data: {
          phone_number: phone,
          address: {
            first_name: firstName,
            last_name: restName.join(" "),
          },
        },
      });
    } catch {
      setStatus("error");
      setError("Network error. Please try again.");
    }
  }

  return (
    <div className="relative rounded-3xl border border-white/60 bg-paper p-5 text-ink shadow-[0_20px_60px_rgba(0,20,12,0.18)] sm:p-6">
      <h2 className="font-serif text-3xl tracking-tight text-pine">Plan your New Year trip</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Send your requirement for {offer.dates}. College ID is mandatory for the student rate.
      </p>

      {status === "success" ? (
        <div className="mt-5 rounded-2xl bg-mint p-4" role="status">
          <p className="font-semibold text-pine">Successful</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Our team has the details and will get back to you.
            {sentWithoutCollegeId
              ? " College ID is mandatory and required for the student rate. Share it when we call so that rate can be confirmed."
              : ""}
          </p>
          <button type="button" className={buttonClass("primary", "mt-4")} onClick={resetForm}>
            Send another enquiry
          </button>
        </div>
      ) : (
        <form className="mt-5" onSubmit={onSubmit}>
          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="offer-company">Company</label>
            <input id="offer-company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <label className="block min-w-0 text-sm">
              <span className={labelClass}>Your name</span>
              <input name="name" required autoComplete="name" placeholder="Your name" className={fieldClass} />
            </label>
            <label className="block min-w-0 text-sm">
              <span className={labelClass}>Phone</span>
              <input
                name="phone"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="Mobile number"
                className={fieldClass}
              />
            </label>
            <label className="col-span-2 block text-sm">
              <span className={labelClass}>Student or non-student</span>
              <select
                name="travellerType"
                required
                value={travellerType}
                onChange={(event) => {
                  setTravellerType(event.target.value);
                  setError("");
                }}
                className={fieldClass}
              >
                <option value="" disabled>
                  Select
                </option>
                <option value="student">Student</option>
                <option value="non-student">Non-student</option>
              </select>
            </label>

            {isStudent ? (
              <>
                <label className="block min-w-0 text-sm">
                  <span className={labelClass}>College name</span>
                  <input name="college" required placeholder="College name" className={fieldClass} />
                </label>
                <label className="block min-w-0 text-sm">
                  <span className={labelClass}>College ID (mandatory)</span>
                  <input
                    name="collegeId"
                    placeholder="ID for each student"
                    className={fieldClass}
                  />
                </label>
                {studentPrice ? (
                  <p className="col-span-2 text-xs leading-relaxed text-pine">
                    <span className="text-muted line-through">{formatInr(studentPrice.regular)}</span>{" "}
                    <span className="text-sm font-semibold text-forest">{formatInr(studentPrice.offer)}</span>{" "}
                    per student. College ID is mandatory and required for this rate.
                  </p>
                ) : null}
              </>
            ) : null}

            {isNonStudent && nonStudentPrice ? (
              <p className="col-span-2 text-xs leading-relaxed text-pine">
                <span className="text-muted line-through">{formatInr(nonStudentPrice.regular)}</span>{" "}
                <span className="text-sm font-semibold text-forest">{formatInr(nonStudentPrice.offer)}</span>{" "}
                per non-student.
              </p>
            ) : null}

            <label className="col-span-2 block text-sm">
              <span className={labelClass}>Trip details (optional)</span>
              <textarea
                name="message"
                maxLength={400}
                placeholder="Hotel preference, nights, and anything we should know."
                className={`${fieldClass} min-h-28 resize-y`}
              />
            </label>
          </div>

          {error ? (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {error}
              {site.email ? (
                <>
                  {" "}
                  You can also email{" "}
                  <a className="font-semibold underline" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                  .
                </>
              ) : null}
            </p>
          ) : null}

          <button type="submit" disabled={status === "sending"} className={buttonClass("primary", "mt-4 w-full")}>
            {status === "sending" ? "Sending..." : "Send enquiry"}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Your details are used only to reply to this enquiry.
            {whatsapp ? (
              <>
                {" "}
                Prefer chat?{" "}
                <TrackLink
                  className="font-semibold text-forest underline"
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  trackEvent="whatsapp_click"
                  trackLocation="offer_form"
                >
                  Message us on WhatsApp
                </TrackLink>
                .
              </>
            ) : null}
          </p>
        </form>
      )}
    </div>
  );
}
