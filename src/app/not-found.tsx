import Link from "next/link";

export default function NotFound() {
  return (
    <main className="desktop-bg flex min-h-screen items-center justify-center p-4">
      <div className="retro-window active">
        <div className="window-titlebar">
          <span>Error 404</span>
        </div>
        <div className="window-content flex flex-col items-center justify-center text-center">
          <h1>Page not found</h1>
          <p className="my-6">There is nothing at this address.</p>
          <Link href="/" className="text-base underline">
            Back to the desktop
          </Link>
        </div>
      </div>
    </main>
  );
}
