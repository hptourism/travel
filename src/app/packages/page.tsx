import type { Metadata } from "next";
import { OfferCard } from "@/components/packages/OfferCard";
import { PackageCard } from "@/components/packages/PackageCard";
import { PageHeader, SectionHeading } from "@/components/ui/SectionHeading";
import { newYearManaliOffer } from "@/data/offers";
import { packages } from "@/data/packages";
import { container } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Tour Packages",
  description:
    "Shimla and Manali tour packages from Delhi and Chandigarh, plus a fixed New Year Manali departure by traveller.",
};

export default function PackagesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Himachal Pradesh only"
        title="Tour packages"
        text="A confirmed Delhi–Shimla–Manali road trip, plus a Chandigarh departure that we quote once you share dates and group size. The New Year Manali group departure is below."
      />
      <section className="py-16 sm:py-20">
        <div className={container}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
            {packages.map((pkg) => (
              <PackageCard key={pkg.slug} pkg={pkg} />
            ))}
          </div>
          <div className="mt-14 sm:mt-20">
            <SectionHeading
              eyebrow={newYearManaliOffer.eyebrow}
              title={newYearManaliOffer.title}
              text="One fixed departure from Delhi. Student pricing needs a college ID. Open the plan for the day-wise route, Sissu, Atal Tunnel, and the booking form."
            />
            <div className="mt-8">
              <OfferCard offer={newYearManaliOffer} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
