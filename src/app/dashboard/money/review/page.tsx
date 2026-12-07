import { redirect } from "next/navigation";

// The review list moved into the one daily review page (businesses + vehicles).
export default function MoneyReviewRedirect() {
  redirect("/dashboard/review");
}
