"use client";

import { FormEvent, useState } from "react";
import type { GroupOffer } from "@/data/offers";
import { suppressEnquiryAutoPopup } from "@/lib/enquiry-auto-popup";
import { gtmEvents, trackGtmEvent } from "@/lib/gtm";
import { formatInr } from "@/lib/format";
import { site } from "@/lib/site";

const fieldClass =
  "w-full min-w-0 rounded-lg border border-[#d7e5dc] bg-white px-3 py-2 text-sm leading-snug text-ink outline-none transition placeholder:text-[#93a59c] focus:border-forest focus:ring-2 focus:ring-forest/15 sm:rounded-xl sm:px-4 sm:py-3.5 sm:text-[15px] sm:leading-normal";
const heroFieldClass =
  "w-full min-w-0 rounded-lg border border-[#d7e5dc] bg-white px-3 py-2 text-sm leading-snug text-ink outline-none transition placeholder:text-[#93a59c] focus:border-forest focus:ring-2 focus:ring-forest/15";
const labelClass =
  "mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#62786e] sm:mb-2 sm:text-[11px] sm:tracking-[0.14em]";
const heroLabelClass =
  "mb-1 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#62786e]";

function hasTwoWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length >= 2;
}

export function OfferEnquiryForm({
  offer,
  titleId,
  cancelAutoPopupOnTwoWords = false,
  placement = "card",
}: {
  offer: GroupOffer;
  titleId?: string;
  /** After two words in a field, the delayed enquiry popup stays closed. */
  cancelAutoPopupOnTwoWords?: boolean;
  /** `hero` sits in the dark offer banner; `card` is the enquiry dialog. */
  placement?: "card" | "hero";
}) {
  const [travellerType, setTravellerType] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [sentWithoutCollegeId, setSentWithoutCollegeId] = useState(false);
  const isHero = placement === "hero";
  const inputClass = isHero ? heroFieldClass : fieldClass;
  const fieldLabelClass = isHero ? heroLabelClass : labelClass;
  const isStudent = travellerType === "student";
  const isNonStudent = travellerType === "non-student";
  const studentPrice = offer.prices.find((price) => price.id === "student");
  const nonStudentPrice = offer.prices.find((price) => price.id === "general");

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

  function onFieldInput(event: FormEvent<HTMLDivElement>) {
    if (!cancelAutoPopupOnTwoWords) return;
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.name === "company") return;
    if (hasTwoWords(target.value)) suppressEnquiryAutoPopup();
  }

  return (
    <div
      className={
        isHero
          ? "relative rounded-[22px] border border-white/80 bg-paper px-4 py-3.5 text-ink shadow-[0_24px_60px_rgba(0,0,0,0.28)] sm:px-5 sm:py-4"
          : "relative rounded-[22px] border border-[#e6efe9] bg-paper px-3.5 py-3 text-ink shadow-[0_18px_50px_rgba(20,38,30,0.08)] sm:rounded-[28px] sm:px-8 sm:py-8"
      }
      onInputCapture={cancelAutoPopupOnTwoWords ? onFieldInput : undefined}
    >
      <h2
        id={titleId}
        className={
          isHero
            ? "font-serif text-2xl leading-tight tracking-tight text-pine"
            : `font-serif text-[1.35rem] leading-tight tracking-tight text-pine sm:text-[2.05rem] sm:leading-[1.15] ${
                titleId ? "pr-10 sm:pr-12" : ""
              }`
        }
      >
        Plan your New Year trip
      </h2>
      <p className={isHero ? "mt-1 text-[13px] leading-snug text-[#5d7268]" : "mt-1 text-[13px] leading-snug text-[#5d7268] sm:mt-3 sm:text-[15px] sm:leading-relaxed"}>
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
          <button
            type="button"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white transition hover:bg-pine"
            onClick={resetForm}
          >
            Send another enquiry
          </button>
        </div>
      ) : (
        <form className={isHero ? "mt-3" : "mt-2.5 sm:mt-6"} onSubmit={onSubmit}>
          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="offer-company">Company</label>
            <input id="offer-company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <div className={isHero ? "grid grid-cols-2 gap-x-2.5 gap-y-2" : "grid grid-cols-2 gap-x-2.5 gap-y-2 sm:gap-x-3 sm:gap-y-4"}>
            <label className="block min-w-0 text-sm">
              <span className={fieldLabelClass}>Your name</span>
              <input name="name" required autoComplete="name" placeholder="Your name" className={inputClass} />
            </label>
            <label className="block min-w-0 text-sm">
              <span className={fieldLabelClass}>Phone</span>
              <input
                name="phone"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="Mobile number"
                className={inputClass}
              />
            </label>
            <label className="col-span-2 block text-sm">
              <span className={fieldLabelClass}>Student or non-student</span>
              <span className="relative block">
                <select
                  name="travellerType"
                  required
                  value={travellerType}
                  onChange={(event) => {
                    setTravellerType(event.target.value);
                    setError("");
                  }}
                  className={`${inputClass} appearance-none pr-10 ${
                    travellerType ? "text-ink" : "text-[#93a59c]"
                  }`}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="student" className="text-ink">
                    Student
                  </option>
                  <option value="non-student" className="text-ink">
                    Non-student
                  </option>
                </select>
                <svg
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-pine sm:right-4"
                >
                  <path
                    d="M5.5 7.5 10 12l4.5-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </label>

            {isStudent ? (
              <>
                <label className="block min-w-0 text-sm">
                  <span className={fieldLabelClass}>College name</span>
                  <input name="college" required placeholder="College name" className={inputClass} />
                </label>
                <label className="block min-w-0 text-sm">
                  <span className={fieldLabelClass}>College ID (mandatory)</span>
                  <input
                    name="collegeId"
                    placeholder="ID for each student"
                    className={inputClass}
                  />
                </label>
                {studentPrice ? (
                  <p className="col-span-2 text-[11px] leading-snug text-pine sm:text-xs sm:leading-relaxed">
                    <span className="text-muted line-through">{formatInr(studentPrice.regular)}</span>{" "}
                    <span className="text-sm font-semibold text-forest">{formatInr(studentPrice.offer)}</span>{" "}
                    per student. College ID is mandatory and required for this rate.
                  </p>
                ) : null}
              </>
            ) : null}

            {isNonStudent && nonStudentPrice ? (
              <p className="col-span-2 text-[11px] leading-snug text-pine sm:text-xs sm:leading-relaxed">
                <span className="text-muted line-through">{formatInr(nonStudentPrice.regular)}</span>{" "}
                <span className="text-sm font-semibold text-forest">{formatInr(nonStudentPrice.offer)}</span>{" "}
                per non-student.
              </p>
            ) : null}

            <label className="col-span-2 block text-sm">
              <span className={fieldLabelClass}>Trip details (optional)</span>
              <textarea
                name="message"
                rows={2}
                maxLength={400}
                placeholder="Hotel preference, nights, and anything we should know."
                className={`${inputClass} ${isHero ? "min-h-14 resize-none" : "min-h-12 resize-none sm:min-h-36 sm:resize-y"}`}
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

          <button
            type="submit"
            disabled={status === "sending"}
            className={`inline-flex w-full items-center justify-center bg-forest font-semibold text-white transition hover:bg-pine disabled:cursor-not-allowed disabled:opacity-60 ${
              isHero ? "mt-3 rounded-lg px-3 py-2.5 text-sm" : "mt-2.5 rounded-lg px-4 py-2.5 text-sm sm:mt-5 sm:rounded-xl sm:py-3.5 sm:text-[15px]"
            }`}
          >
            {status === "sending" ? "Sending..." : "Send enquiry"}
          </button>
          <p className={isHero ? "mt-1.5 text-[11px] leading-snug text-[#6d8278]" : "mt-1.5 text-[11px] leading-snug text-[#6d8278] sm:mt-3 sm:text-xs sm:leading-relaxed"}>
            Your details are used only to reply to this enquiry.
          </p>
        </form>
      )}
    </div>
  );
}
