import { cn } from "@/lib/utils";
import { CircleCheck } from "@/components/icons/nucleo/circle-check";

export type PasswordRequirement = { label: string; test: (password: string) => boolean };

export const DEFAULT_PASSWORD_REQUIREMENTS: PasswordRequirement[] = [
  { label: "8+ characters", test: (p) => p.length >= 8 },
  { label: "Number", test: (p) => /\d/.test(p) },
  { label: "Uppercase", test: (p) => /[A-Z]/.test(p) },
  { label: "Lowercase", test: (p) => /[a-z]/.test(p) },
];

export interface PasswordRequirementsProps {
  password: string;
  requirements?: PasswordRequirement[];
  /** Highlight unmet requirements in red (e.g. after a failed submit). */
  showErrors?: boolean;
  className?: string;
  id?: string;
}

export function PasswordRequirements({
  password,
  requirements = DEFAULT_PASSWORD_REQUIREMENTS,
  showErrors,
  className,
  id,
}: PasswordRequirementsProps) {
  return (
    <ul id={id} className={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5", className)} aria-label="Password requirements">
      {requirements.map(({ label, test }) => {
        const met = password.length > 0 && test(password);
        return (
          <li
            key={label}
            className={cn(
              "flex items-center gap-1 text-xs transition-colors duration-150",
              met ? "text-content-success" : showErrors ? "text-content-error" : "text-content-subtle",
            )}
          >
            <CircleCheck
              aria-hidden
              className={cn(
                "size-3 transition-[opacity,transform] duration-200",
                met ? "scale-100 opacity-100" : "scale-90 opacity-40",
              )}
            />
            {label}
            <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}
