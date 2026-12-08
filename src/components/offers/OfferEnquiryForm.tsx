"use client";

import { FormEvent, useState } from "react";
import type { GroupOffer } from "@/data/offers";
import { gtmEvents, trackGtmEvent } from "@/lib/gtm";
import { formatInr } from "@/lib/format";
import { site } from "@/lib/site";

const fieldClass =
  "w-full min-w-0 rounded-xl border border-[#d7e5dc] bg-white px-4 py-3.5 text-[15px] leading-normal text-ink outline-none transition placeholder:text-[#93a59c] focus:border-forest focus:ring-2 focus:ring-forest/15";
const labelClass =
  "mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62786e]";

export function OfferEnquiryForm({ offer }: { offer: GroupOffer }) {
  const [travellerType, setTravellerType] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [sentWithoutCollegeId, setSentWithoutCollegeId] = useState(false);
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

  return (
    <div className="relative rounded-[28px] border border-[#e6efe9] bg-paper px-5 py-6 text-ink shadow-[0_18px_50px_rgba(20,38,30,0.08)] sm:px-8 sm:py-8">
      <h2 className="font-serif text-[1.85rem] leading-[1.15] tracking-tight text-pine sm:text-[2.05rem]">
        Plan your New Year trip
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[#5d7268]">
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
        <form className="mt-6" onSubmit={onSubmit}>
          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="offer-company">Company</label>
            <input id="offer-company" name="company" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-4">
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
              <span className="relative block">
                <select
                  name="travellerType"
                  required
                  value={travellerType}
                  onChange={(event) => {
                    setTravellerType(event.target.value);
                    setError("");
                  }}
                  className={`${fieldClass} appearance-none pr-11 ${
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
                  className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-pine"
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
                className={`${fieldClass} min-h-36 resize-y`}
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
            className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-forest px-4 py-3.5 text-[15px] font-semibold text-white transition hover:bg-pine disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "sending" ? "Sending..." : "Send enquiry"}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-[#6d8278]">
            Your details are used only to reply to this enquiry.
          </p>
        </form>
      )}
    </div>
  );
}
