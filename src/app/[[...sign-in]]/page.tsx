"use client";

import { SignIn, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const LoginPage = () => {
  const { isLoaded, isSignedIn, user } = useUser();

  const router = useRouter();

  useEffect(() => {
    const role = user?.publicMetadata.role;

    if (role) {
      router.push(`/${role}`);
    }
  }, [user, router]);

  return (
    <div className="h-screen flex items-center justify-center bg-ink-700 px-4">
      <div className="flex flex-col items-center gap-8">
        <div className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="Fred School"
            width={32}
            height={32}
            className="rounded-md"
          />
          <span className="font-display text-xl text-white tracking-tight">
            Fred School
          </span>
        </div>
        <div className="bg-surface rounded-xl shadow-pop p-2">
          <SignIn path="/" routing="path" />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
