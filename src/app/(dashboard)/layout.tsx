import Menu from "@/components/Menu";
import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="h-screen flex bg-canvas">
      {/* SIDEBAR */}
      <div className="w-[14%] md:w-[8%] lg:w-[16%] xl:w-[14%] bg-ink-700 flex flex-col">
        <Link
          href="/"
          className="flex items-center justify-center lg:justify-start gap-2.5 px-4 py-5"
        >
          <Image
            src="/logo.png"
            alt="logo"
            width={28}
            height={28}
            className="rounded-md"
          />
          <span className="hidden lg:block font-display text-[17px] tracking-tight text-white">
            Fred School
          </span>
        </Link>
        <div className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-4">
          <Menu />
        </div>
      </div>
      {/* MAIN */}
      <div className="w-[86%] md:w-[92%] lg:w-[84%] xl:w-[86%] overflow-y-scroll flex flex-col">
        <Navbar />
        {children}
      </div>
    </div>
  );
}
