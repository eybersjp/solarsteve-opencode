import { redirect } from "next/navigation";

export default function MyQuoteRedirect() {
  redirect("/portal/quotes");
}
