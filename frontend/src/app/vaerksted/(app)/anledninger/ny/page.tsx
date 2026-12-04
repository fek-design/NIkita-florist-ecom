import { OccasionForm } from "@/components/admin/occasion-form";

/** "+ Ny anledning": B5's form, empty; the new occasion starts hidden. */
export default function NewOccasion() {
  return <OccasionForm initial={null} />;
}
