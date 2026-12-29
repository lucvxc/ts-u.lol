import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export function Back() {
  return (
    <Link
      href="/"
      className="flex w-fit items-center gap-2 self-start text-sm text-zinc-400 transition-colors hover:text-white"
    >
      <FiArrowLeft /> back
    </Link>
  );
}
