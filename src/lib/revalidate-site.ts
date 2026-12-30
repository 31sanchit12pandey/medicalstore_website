import { revalidatePath } from "next/cache";

export function revalidatePublicSite() {
  revalidatePath("/");
  revalidatePath("/medicines");
  revalidatePath("/about");
  revalidatePath("/licence");
  revalidatePath("/contact");
  revalidatePath("/privacy-policy");
  revalidatePath("/terms");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
}
