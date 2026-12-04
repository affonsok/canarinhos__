export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f9fafb] text-[#1c252e] dark:bg-[#141a21] dark:text-[#f9fafb] antialiased">
      {children}
    </div>
  );
}
