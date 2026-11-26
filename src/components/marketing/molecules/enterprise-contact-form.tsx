"use client";

import { Check2 } from "@/components/icons/nucleo/check2";
import { Minus } from "@/components/icons/nucleo/minus";
import { AnimatedSizeContainer } from "@/components/ui/animated-size-container";
import {
  enterpriseCta,
  type EnterpriseContactFormContent,
} from "@/content/pages/enterprise";
import { cn } from "@/lib/utils";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const labelClass =
  "mb-2 block text-sm font-medium text-neutral-400 tracking-[-0.28px]";
const fieldClass =
  "block h-10 w-full rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm text-white placeholder-neutral-600 transition-colors focus:border-neutral-500 focus:outline-none focus:ring-0";
const EMAIL = /^.+@.+\..+$/;

export type EnterpriseContactValues = {
  email: string;
  name: string;
  company: string;
  country: string;
  products: string[];
  portfolio: string;
  comments: string;
};

/**
 * Dark "Book a demo" form: a work email (debounced, personal domains rejected) reveals name, institution,
 * country, services of interest and portfolio size. Without `onSubmit` nothing is sent and the success state is shown.
 */
export function EnterpriseContactForm({
  content = enterpriseCta.form,
  onSubmit,
  scrollOnSubmit = true,
  commentsRows = 5,
}: {
  content?: EnterpriseContactFormContent;
  /** Receives the values; dub.co posts them to its sales API. Throw to stay on the form. */
  onSubmit?: (values: EnterpriseContactValues) => void | Promise<void>;
  scrollOnSubmit?: boolean;
  commentsRows?: number;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [email, setEmail] = useState("");
  const [debouncedEmail, setDebouncedEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("");
  const [products, setProducts] = useState<string[]>([]);
  const [portfolio, setPortfolio] = useState("");
  const [comments, setComments] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedEmail(email), 500);
    return () => clearTimeout(t);
  }, [email]);

  const emailValid = !!debouncedEmail && EMAIL.test(debouncedEmail);
  const blocked =
    emailValid && content.blockedDomains.includes(debouncedEmail.split("@")[1]);
  const revealed = emailValid && !blocked;

  // Hidden fields drop their values (react-hook-form's shouldUnregister on dub.co).
  useEffect(() => {
    if (!revealed) {
      setName("");
      setCompany("");
      setCountry("");
      setProducts([]);
      setPortfolio("");
    }
  }, [revealed]);

  const invalid =
    !emailValid ||
    blocked ||
    !name.trim() ||
    !company.trim() ||
    !country.trim() ||
    !comments.trim() ||
    !products.length ||
    !portfolio;
  const sending = status === "sending";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (invalid || sending) return;
    setStatus("sending");
    try {
      await onSubmit?.({
        email,
        name,
        company,
        country,
        products,
        portfolio,
        comments,
      });
      setStatus("sent");
      if (scrollOnSubmit) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("idle");
    }
  }

  // Cmd+Enter in the textarea submits, like dub.co.
  const onCommentsKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && e.metaKey) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  const select = (key: "portfolio", label: ReactNode) => {
    const field = content[key];
    return (
      <div>
        <label htmlFor={key} className={labelClass}>
          {label}
        </label>
        <div className="relative">
          <select
            id={key}
            name={key}
            required
            value={portfolio}
            onChange={(e) => setPortfolio(e.target.value)}
            className={cn(
              fieldClass,
              "appearance-none pr-9",
              !portfolio && "text-neutral-600",
            )}
          >
            <option disabled value="">
              {field.placeholder}
            </option>
            {field.options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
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
            className="lucide lucide-chevron-down pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-500"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {status === "sent" ? (
          <motion.div
            key="sent"
            className="flex flex-col items-center justify-center space-y-8 py-16"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <svg
              height="18"
              width="18"
              viewBox="0 0 18 18"
              xmlns="http://www.w3.org/2000/svg"
              className="size-7 text-green-500"
            >
              <g fill="currentColor">
                <path
                  d="M9,1C4.589,1,1,4.589,1,9s3.589,8,8,8,8-3.589,8-8S13.411,1,9,1Zm3.843,5.708l-4.25,5.5c-.136,.176-.343,.283-.565,.291-.01,0-.019,0-.028,0-.212,0-.415-.09-.558-.248l-2.25-2.5c-.277-.308-.252-.782,.056-1.06,.309-.276,.781-.252,1.06,.056l1.648,1.832,3.701-4.789c.253-.328,.725-.388,1.052-.135,.328,.253,.388,.724,.135,1.052Z"
                  fill="currentColor"
                />
              </g>
            </svg>
            <p className="text-center text-base text-neutral-300">
              {content.success[0]}
              <br />
              {content.success[1]}
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            noValidate
            onSubmit={handleSubmit}
            className="grid grid-cols-1 p-6"
            initial={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div>
              <label htmlFor="email" className={labelClass}>
                {content.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={content.emailPlaceholder}
                className={cn("relative z-10", fieldClass)}
                name="email"
                value={email}
                aria-invalid={emailError || blocked}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError(false);
                }}
                onBlur={() => setEmailError(!EMAIL.test(email))}
              />
              <div className="-mt-1.5">
                <AnimatedSizeContainer height>
                  {(blocked || emailError) && (
                    <div className="flex items-center gap-2 rounded-b-lg bg-neutral-800 p-2 pt-3 text-xs text-neutral-300">
                      <svg
                        height="18"
                        width="18"
                        viewBox="0 0 18 18"
                        xmlns="http://www.w3.org/2000/svg"
                        className="size-3.5"
                      >
                        <g fill="currentColor">
                          <circle
                            cx="9"
                            cy="9"
                            fill="none"
                            r="7.25"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                          />
                          <line
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            x1="9"
                            x2="9"
                            y1="5.431"
                            y2="9.569"
                          />
                          <path
                            d="M9,13.417c-.552,0-1-.449-1-1s.448-1,1-1,1,.449,1,1-.448,1-1,1Z"
                            fill="currentColor"
                            stroke="none"
                          />
                        </g>
                      </svg>
                      {content.emailError}
                    </div>
                  )}
                </AnimatedSizeContainer>
              </div>
            </div>
            <AnimatedSizeContainer
              height
              className="-m-1"
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {revealed && (
                <div className="grid w-full animate-fade-in gap-8 p-1 pt-9 [animation-duration:300ms]">
                  <div>
                    <label htmlFor="name" className={labelClass}>
                      {content.nameLabel}
                    </label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      placeholder={content.namePlaceholder}
                      className={fieldClass}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className={labelClass}>
                      {content.companyLabel}
                    </label>
                    <input
                      id="company"
                      type="text"
                      name="company"
                      placeholder={content.companyPlaceholder}
                      className={fieldClass}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="country" className={labelClass}>
                      {content.countryLabel}
                    </label>
                    <input
                      id="country"
                      type="text"
                      name="country"
                      autoComplete="country-name"
                      placeholder={content.countryPlaceholder}
                      className={fieldClass}
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="useCase" className={labelClass}>
                      {content.productsLabel}
                    </label>
                    <div className="flex flex-col gap-2">
                      {content.products.map((p) => (
                        <label key={p} className="flex items-center gap-2">
                          <CheckboxPrimitive.Root
                            checked={products.includes(p)}
                            onCheckedChange={(on) =>
                              setProducts((cur) =>
                                on ? [...cur, p] : cur.filter((x) => x !== p),
                              )
                            }
                            className="peer size-4 shrink-0 rounded border border-neutral-600 bg-neutral-800 outline-none focus-visible:border-black disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-white data-[state=indeterminate]:bg-blue-500 [&_svg]:text-neutral-900"
                          >
                            <CheckboxPrimitive.Indicator className="group/indicator flex items-center justify-center text-white">
                              <Check2 className="size-3 group-data-[state=indeterminate]/indicator:hidden" />
                              <Minus className="size-3 group-data-[state=checked]/indicator:hidden" />
                            </CheckboxPrimitive.Indicator>
                          </CheckboxPrimitive.Root>
                          <span className="text-sm text-neutral-300">{p}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {select("portfolio", content.portfolio.label)}
                </div>
              )}
            </AnimatedSizeContainer>
            <div className="mt-8">
              <label htmlFor="comments" className={labelClass}>
                {content.commentsLabel}
              </label>
              <textarea
                id="comments"
                rows={commentsRows}
                className={cn(fieldClass, "h-auto resize-none py-2.5")}
                placeholder={content.commentsPlaceholder}
                name="comments"
                value={comments}
                onKeyDown={onCommentsKeyDown}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>
            <div className="mt-5">
              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  disabled={invalid || sending}
                  className={cn(
                    "flex h-11 w-fit items-center justify-center rounded-[10px] bg-white px-[18px] text-sm font-medium text-neutral-900 shadow-[0px_0px_0px_1px_rgba(0,0,0,0.06),0px_1px_2px_-1px_rgba(0,0,0,0.06),0px_2px_4px_0px_rgba(0,0,0,0.04)] transition-opacity",
                    (invalid || sending) && "cursor-not-allowed opacity-50",
                  )}
                >
                  {sending ? content.sendingLabel : content.submitLabel}
                </button>
                <span className="text-sm text-neutral-500">{content.hint}</span>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
