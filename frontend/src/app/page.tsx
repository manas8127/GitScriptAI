import { redirect } from "next/navigation";

// Root redirects to the project dashboard
export default function RootPage() {
  redirect("/projects");
}
