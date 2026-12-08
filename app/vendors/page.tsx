import { redirect } from "next/navigation";

/** Vendors are booked only inside the venue booking flow (add-ons step). */
export default function Page() {
  redirect("/book-venue");
}
