"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/classname.util";
import LogoutButton from "../molecules/LogoutButton";

interface HeaderNavProps {
  navItems: { name: string; path: string }[];
  loggedIn: boolean;
}

export default function HeaderNav({ navItems, loggedIn }: HeaderNavProps) {
  const pathname = usePathname();

  return (
    <nav className="flex space-x-4 items-center">
      {navItems.map((item) => {
        const isActive = pathname === item.path; // cek path aktif
        return (
          <Link
            key={item.path}
            href={item.path}
            className={cn(
              "px-3 py-2 rounded-md text-sm font-medium",
              isActive
                ? "bg-blue-100 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            {item.name}
          </Link>
        );
      })}
      {loggedIn && <LogoutButton />}
    </nav>
  );
}
