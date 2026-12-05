/** Same ruled sheet as marketing, without the site header/footer. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[repeating-linear-gradient(0deg,transparent_0_5px,rgb(228_231_236/0.7)_5px_6px)]">
      <main id="main" className="mx-auto flex min-h-screen max-w-[1320px] flex-col border-x border-line bg-paper">{children}</main>
    </div>
  );
}
