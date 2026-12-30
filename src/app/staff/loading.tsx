import { Skeleton } from "@/components/ui/feedback";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-310 px-4 py-5">
      <Skeleton />
    </main>
  );
}
