import Link from "next/link";
import { OpeningHoursList } from "@/features/clinics/components/opening-hours-list";
import type { OpeningHours } from "@/features/clinics/schema";
import { fill } from "@/i18n/locale";
import { getDictionary } from "@/i18n/server";

/**
 * The physio's Today tab, under their agenda (checklist #10, #17): the hours
 * they saved, so a change shows at once, then the clinic they work at and its
 * opening hours, smaller.
 */
export async function MyHours({
  weeklyHours,
  clinic,
}: {
  /** Null until the physio saves their hours. */
  weeklyHours: OpeningHours | null;
  clinic: { name: string; address: string; openingHours: OpeningHours };
}) {
  const { t } = await getDictionary();
  const o = t.clinic.overview;
  return (
    <>
      <section
        aria-labelledby="my-hours-title"
        className="flex flex-col gap-3 rounded-[18px] border bg-card p-5 sm:p-8"
      >
        <h2 id="my-hours-title" className="font-heading font-semibold text-xl">
          {o.myHours}
        </h2>
        {weeklyHours ? (
          <OpeningHoursList
            hours={weeklyHours}
            closedLabel={t.team.hours.notWorking}
          />
        ) : (
          <p className="rounded-[14px] bg-status-pending px-4 py-3 text-status-pending-foreground">
            {o.myHoursNotSaved}
          </p>
        )}
        <Link
          href="/clinic/hours"
          className="flex min-h-11 items-center self-start text-primary underline underline-offset-4"
        >
          {weeklyHours ? o.changeMyHours : o.setMyHours}
        </Link>
      </section>
      <section
        aria-labelledby="clinic-hours-title"
        className="flex flex-col gap-3 rounded-[18px] border bg-card p-5 text-sm sm:p-8"
      >
        <p className="text-base">
          {fill(o.physioAt, { clinic: clinic.name, address: clinic.address })}
        </p>
        <h2
          id="clinic-hours-title"
          className="font-semibold text-muted-foreground"
        >
          {o.clinicHours}
        </h2>
        <OpeningHoursList hours={clinic.openingHours} />
      </section>
    </>
  );
}
