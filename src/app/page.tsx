"use client";

import { useSession, signOut } from "next-auth/react";

export default function HomePage() {
  const { data: session } = useSession();

  if (!session)
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-2xl">You are not signed in ❌</h1>
        <a
          href="/signin"
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md"
        >
          Go to Sign In
        </a>
      </div>
    );

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4">
      <h1 className="text-3xl font-bold">Welcome, {session.user?.name} 🎉</h1>
      <p>User ID: {session.user?.id}</p>
      <button
        onClick={() => signOut({ callbackUrl: "/signin" })}
        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
      >
        Sign out
      </button>
    </div>
  );
}
