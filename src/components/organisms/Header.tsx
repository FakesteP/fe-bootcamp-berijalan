import Link from "next/link";
import { cn } from "@/utils/classname.util";
import { getToken } from "@/utils/cookie.util";
import LogoutButton from "../molecules/LogoutButton";
import HeaderNav from "./HeaderNav";

export default async function Header() {
  const token = await getToken();
  const loggedIn = !!token;

  const navItems = [
    { name: "Dashboard", path: "/" },
    { name: "Admin Management", path: "/admin" },
    ...(loggedIn ? [] : [{ name: "Login", path: "/login" }]),
  ];

  return (
    <header className="bg-white shadow">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="text-xl font-bold text-blue-600">
            Queue Management System
          </Link>
          <HeaderNav navItems={navItems} loggedIn={loggedIn} />
        </div>
      </div>
    </header>
  );
}
