import { FilterList } from "@/components/composed/filter/filter-list";
import { FilterSelect } from "@/components/composed/filter/filter-select";
import { FilterSidebar } from "@/components/composed/filter/filter-sidebar";

const Filter = {
  Select: FilterSelect,
  List: FilterList,
  Sidebar: FilterSidebar,
};

export { FilterOptionRow } from "@/components/composed/filter/filter-option-row";
export {
  encodeRangeToken,
  normalizeActiveFilter,
  parseRangeToken,
} from "@/components/composed/filter/types";
export type {
  ActiveFilterInput,
  Filter as FilterConfig,
  FilterOption,
} from "@/components/composed/filter/types";
export { Filter };
