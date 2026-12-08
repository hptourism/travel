import Image from "next/image";
import Link from "next/link";
import type { GroupOffer } from "@/data/offers";
import { formatInr } from "@/lib/format";
import { buttonClass } from "@/lib/styles";

export function OfferCard({ offer }: { offer: GroupOffer }) {
  return (
    <Link href={`/packages/${offer.slug}`} className="group block rounded-3xl focus-visible:outline-offset-4">
      <article className="overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_16px_40px_rgba(8,61,41,0.06)] sm:rounded-3xl">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative h-44 sm:h-52 lg:h-full lg:min-h-[240px]">
            <Image
              src={offer.image.src}
              alt={offer.image.alt}
              fill
              className="object-cover object-[center_42%] transition duration-500 group-hover:scale-[1.02]"
              sizes="(max-width: 1024px) 100vw, 55vw"
            />
            <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink sm:left-4 sm:top-4">
              {offer.eyebrow}
            </span>
          </div>
          <div className="flex flex-col justify-center p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
              {offer.dates}
            </p>
            <h3 className="mt-1 font-serif text-xl leading-tight text-pine sm:text-2xl">
              {offer.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-sm leading-snug text-muted">{offer.summary}</p>
            <p className="mt-2 text-xs font-semibold text-pine">
              {offer.pickup} · {offer.vehicle}
            </p>
            <p className="mt-1 line-clamp-1 text-xs leading-snug text-muted">
              {offer.places.map((place) => place.name).join(" · ")}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {offer.prices.map((price) => (
                <div key={price.id} className="rounded-xl bg-mint px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                    {price.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted line-through">{formatInr(price.regular)}</p>
                  <p className="font-serif text-xl leading-none text-pine sm:text-2xl">
                    {formatInr(price.offer)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">{price.unit}</p>
                  {price.note ? (
                    <p className="mt-1 text-[11px] font-semibold leading-snug text-pine">{price.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
            <span className={buttonClass("primary", "mt-3 w-full sm:w-auto")}>View plan and book</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
