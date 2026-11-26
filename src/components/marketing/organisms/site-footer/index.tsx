"use client";

import { LinkedIn } from "@/components/icons/linkedin";
import { Twitter } from "@/components/icons/twitter";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { ProductBadge } from "@/components/marketing/atoms/product-icon";
import { footerContent, type FooterContent, type FooterLink } from "@/content/landing/footer";
import { cn } from "@/lib/utils";

const socialIcons = { twitter: Twitter, linkedin: LinkedIn };

const heading = "text-sm font-medium text-neutral-900";
const list = "mt-2.5 flex flex-col gap-3.5";
const link = "flex items-center gap-2 text-sm text-neutral-500 transition-colors duration-75 hover:text-neutral-700";

function ChevronDown() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-chevron-down size-3.5"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ExternalArrow() {
  return (
    <svg height="18" width="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" className="size-3.5">
      <g fill="currentColor">
        <path d="M2.75,10.75v2.5c0,1.105,.895,2,2,2H15.25" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        <path d="M15,6h-4c-2.347,0-4.25,1.903-4.25,4.25h0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        <polyline fill="none" points="12 2.75 15.25 6 12 9.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

function LinkList({ items, gap1 }: { items: FooterLink[]; gap1?: boolean }) {
  return (
    <>
      {items.map((item) => (
        <li key={item.name}>
          <a href={item.href} target={item.target} className={cn(link, gap1 && "gap-1")}>
            {item.product && <ProductBadge product={item.product} />}
            {item.name}
            {item.target && <ExternalArrow />}
          </a>
        </li>
      ))}
    </>
  );
}

/** Site footer: logo + socials, four link columns, status / powered by / copyright row. */
export function SiteFooter({ content = footerContent }: { content?: FooterContent }) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-screen-lg overflow-hidden border-0 border-neutral-200 bg-transparent px-3 py-16 backdrop-blur-lg md:rounded-t-2xl lg:px-4 xl:px-0">
      <footer>
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="flex flex-col gap-6">
            <div className="grow">
              <a href={content.homeHref} className="block max-w-fit">
                <span className="sr-only">Komputy home</span>
                <div className="max-w-fit">
                  <KomputyLogo />
                </div>
              </a>
            </div>
            <div className="flex items-center gap-3">
              {content.social.map(({ name, href, icon }) => {
                const Icon = socialIcons[icon];
                return (
                  <a key={name} href={href} target="_blank" rel="noreferrer" className="group rounded-full p-1">
                    <span className="sr-only">{name}</span>
                    <Icon className="size-4 text-neutral-900 transition-colors duration-75 group-hover:text-neutral-600" />
                  </a>
                );
              })}
            </div>
          </div>
          <div className="mt-16 grid grid-cols-2 gap-4 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2">
              <div className="grid gap-8">
                <div>
                  <h3 className={heading}>Product</h3>
                  <ul role="list" className={list}>
                    <LinkList items={content.product} />
                  </ul>
                </div>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className={heading}>Resources</h3>
                <ul role="list" className={list}>
                  <LinkList items={content.resources} gap1 />
                </ul>
              </div>
            </div>
            <div className="md:grid md:grid-cols-2">
              <div className="grid gap-8">
                <div>
                  <h3 className={heading}>Company</h3>
                  <ul role="list" className={list}>
                    <LinkList items={content.company} gap1 />
                  </ul>
                </div>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className={heading}>Legal</h3>
                <ul role="list" className={list}>
                  <LinkList items={content.legal} />
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 grid grid-cols-1 items-center gap-8 sm:grid-cols-3">
          <a
            href={content.status.href}
            className="group flex max-w-fit items-center gap-2 rounded-lg border border-neutral-200 bg-white py-2 pl-2 pr-2.5 transition-colors hover:bg-neutral-50 active:bg-neutral-100"
          >
            <div className="relative size-2">
              <div className="absolute inset-0 m-auto size-2 animate-ping items-center justify-center rounded-full bg-green-500 group-hover:animate-none" />
              <div className="absolute inset-0 z-10 m-auto size-2 rounded-full bg-green-500" />
            </div>
            <p className="text-xs font-medium leading-none text-neutral-600">{content.status.label}</p>
          </a>
          <p className="text-xs text-neutral-500 sm:text-center">{content.poweredBy}</p>
          <p className="text-xs text-neutral-500 sm:text-right">
            © {new Date().getFullYear()} {content.copyright}
          </p>
        </div>
      </footer>
    </div>
  );
}
