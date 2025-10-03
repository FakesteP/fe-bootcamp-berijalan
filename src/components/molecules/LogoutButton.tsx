"use client";
import React from "react";
import Button from "@/components/atoms/Button";
import { useLogoutUser } from "@/services/auth/wrapper.service";

export default function LogoutButton() {
  const { mutate: logout } = useLogoutUser();

  return (
    <Button variant="danger" size="sm" onClick={() => logout()}>
      Logout
    </Button>
  );
}
