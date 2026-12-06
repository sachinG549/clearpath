import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-medium tracking-tight">No guide at this address</h1>
      <p className="mt-3 text-muted-foreground">
        It may not have been generated yet. Search the library, or ask Clearpath to research the app.
      </p>
      <Link href="/" className={`${buttonVariants()} mt-6`}>
        Back to the library
      </Link>
    </div>
  );
}
