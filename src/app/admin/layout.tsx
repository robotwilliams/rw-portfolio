// Force dynamic rendering for admin routes
export const dynamic = "force-dynamic";
export const revalidate = 0;

// Admin skips the desktop
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
