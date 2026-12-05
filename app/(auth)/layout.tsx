/** Same ruled sheet as marketing, without the site header/footer. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen overflow-x-clip md:px-6 bg-[repeating-linear-gradient(0deg,transparent_0_5px,rgb(228_231_236/0.7)_5px_6px)]">
      <main id="main" className="@container flex min-h-screen flex-col bg-paper md:border-x md:border-line">{children}</main>
    </div>
  );
}
