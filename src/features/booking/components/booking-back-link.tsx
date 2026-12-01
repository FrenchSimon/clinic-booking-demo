import { BackLink } from "@/components/back-link";
import { getStaffClinic } from "@/features/clinics/queries";
import { getDictionary } from "@/i18n/server";
import { getUser } from "@/server/auth";

/**
 * Above the booking steps (checklist #8, #11): back to where a signed-in
 * visitor came from. The owner and the physios go back to the clinic space,
 * a patient to their bookings. Nothing for someone not signed in.
 */
export async function BookingBackLink() {
  const user = await getUser();
  if (!user) return null;
  const { t } = await getDictionary();
  if (await getStaffClinic(user.id)) {
    return <BackLink href="/clinic" label={t.booking.backToClinic} />;
  }
  return <BackLink href="/bookings" label={t.booking.mine.back} />;
}
