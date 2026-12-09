import type { Metadata } from "next";
import Link from "next/link";
import { OfferEnquiryForm } from "@/components/offers/OfferEnquiryForm";
import { IconCheck, IconPin } from "@/components/ui/Icons";
import { newYearManaliOffer } from "@/data/offers";
import { formatInr } from "@/lib/format";
import { buttonClass, container } from "@/lib/styles";

const offer = newYearManaliOffer;

export const metadata: Metadata = {
  title: offer.title,
  description: offer.description,
};

export default function NewYearManaliPage() {
  return (
    <>
      <section className="bg-pine text-white">
        <div
          className={`${container} grid items-center gap-6 py-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] lg:gap-10 lg:py-10`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-soft">
              {offer.eyebrow} · {offer.vehicle}
            </p>
            <h1 className="mt-3 max-w-xl font-serif text-4xl tracking-tight sm:text-5xl">
              {offer.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">{offer.description}</p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-white/10 px-3 py-1.5">{offer.dates}</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">{offer.pickup}</span>
              <span className="rounded-full bg-gold px-3 py-1.5 font-semibold text-ink">
                College ID mandatory for students
              </span>
            </div>
            <Link href="#book" className={buttonClass("gold", "mt-6 lg:hidden")}>
              Book this departure
            </Link>
          </div>
          <div id="book" className="scroll-mt-32 mx-auto w-full max-w-lg lg:mx-0 lg:max-w-none">
            <OfferEnquiryForm offer={offer} placement="hero" cancelAutoPopupOnTwoWords />
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className={container}>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="order-2 space-y-10 lg:order-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">Sightseeing</p>
                <h2 className="mt-2 font-serif text-3xl tracking-tight text-pine sm:text-4xl">
                  Places we'll cover
                </h2>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                  We'll roam these places and explore them on this trip.
                </p>
                <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {offer.places.map((place) => (
                    <li
                      key={place.name}
                      className="flex min-h-28 flex-col items-center justify-center gap-2.5 rounded-2xl border border-line bg-paper px-3 py-4 text-center"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mint text-forest">
                        <IconPin className="h-4 w-4" />
                      </span>
                      <h3 className="font-serif text-xl leading-tight text-pine">{place.name}</h3>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-serif text-3xl text-pine">Day-wise plan</h2>
                <ol className="mt-6 space-y-6 border-l border-line pl-6">
                  {offer.days.map((day) => (
                    <li key={day.day} className="relative">
                      <span className="absolute -left-[31px] mt-2 h-3 w-3 rounded-full bg-forest" />
                      <h3 className="font-serif text-2xl text-pine">{day.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{day.description}</p>
                      <p className="mt-2 text-sm font-semibold text-ink">Overnight: {day.overnight}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <article className="rounded-2xl border border-line bg-paper p-4 sm:rounded-3xl sm:p-5">
                <h2 className="font-serif text-2xl text-pine">Included</h2>
                <ul className="mt-4 space-y-3">
                  {offer.inclusions.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-relaxed text-ink">
                      <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <div className="rounded-3xl border border-gold/60 bg-[#fff8e8] p-5 text-sm leading-relaxed text-[#6d5420]">
                <h2 className="font-serif text-2xl text-pine">Before you book</h2>
                <ul className="mt-3 space-y-2">
                  {offer.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="order-1 h-fit rounded-3xl border border-line bg-paper p-5 lg:sticky lg:top-28 lg:order-2">
              <h2 className="font-serif text-2xl text-pine">New Year pricing</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3">
                {offer.prices.map((price) => (
                  <li key={price.id} className="rounded-2xl bg-mint p-3">
                    <p className="text-sm font-semibold text-pine">{price.label}</p>
                    <p className="mt-1 text-xs text-muted line-through">{formatInr(price.regular)} regular</p>
                    <p className="font-serif text-3xl text-forest">{formatInr(price.offer)}</p>
                    <p className="text-xs text-muted">{price.unit}</p>
                    {price.note ? (
                      <p className="mt-2 text-xs font-semibold text-pine">{price.note}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                {offer.dates}. {offer.pickup}. College ID is mandatory for the student rate.
              </p>
              <Link href="#book" className={buttonClass("primary", "mt-5 w-full")}>
                Go to the booking form
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
