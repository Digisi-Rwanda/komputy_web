import { pricingTestimonials, type PricingTestimonial as Testimonial } from "@/content/pages/pricing";
import { CenteredTestimonial } from "@/components/marketing/molecules/centered-testimonial";

/** Full-width testimonial band between pricing sections. */
export function PricingTestimonial({ testimonial = pricingTestimonials[0] }: { testimonial?: Testimonial }) {
  return (
    <div className="grid-section relative overflow-clip px-4 border-grid-border [.grid-section_~_&]:border-t-0 border-y">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x">
        <CenteredTestimonial testimonial={testimonial} />
      </div>
    </div>
  );
}
