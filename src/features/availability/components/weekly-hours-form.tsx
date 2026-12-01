"use client";

import { startTransition, useActionState, useState } from "react";
import { FormMessage } from "@/components/field";
import { Button } from "@/components/ui/button";
import {
  type HoursStrings,
  OpeningHoursFields,
} from "@/features/clinics/components/opening-hours-fields";
import type { OpeningHours } from "@/features/clinics/schema";
import { type ScheduleFormState, saveWeeklyHours } from "../actions";

// Submitted by hand: React's automatic reset after a form action would
// untick the day checkboxes without updating their state.
type WeeklyHoursStrings = {
  legend: string;
  notWorking: string;
  saving: string;
  save: string;
};

export function WeeklyHoursForm({
  initial,
  t,
  hours: hoursStrings,
}: {
  initial: OpeningHours;
  t: WeeklyHoursStrings;
  /** Day names and time labels in the page's language. */
  hours: HoursStrings;
}) {
  const [state, action, pending] = useActionState<ScheduleFormState, FormData>(
    saveWeeklyHours,
    {},
  );
  const [hours, setHours] = useState(initial);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="flex flex-col gap-4"
      noValidate
    >
      <OpeningHoursFields
        value={hours}
        onChange={setHours}
        errors={state.fieldErrors}
        errorPrefix="weeklyHours"
        strings={hoursStrings}
        legend={t.legend}
        closedLabel={t.notWorking}
      />
      <FormMessage error={state.error} message={state.message} />
      <Button
        type="submit"
        disabled={pending}
        className="w-full sm:w-auto sm:self-start"
      >
        {pending ? t.saving : t.save}
      </Button>
    </form>
  );
}
