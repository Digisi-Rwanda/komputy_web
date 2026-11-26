"use client";

import { cn } from "@/lib/utils";
import { Table } from "@tanstack/react-table";
import { Command } from "cmdk";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "@/components/icons/nucleo/check";
import { Gear } from "@/components/icons/nucleo/gear";
import { Popover } from "@/components/ui/popover";
import { ScrollContainer } from "@/components/ui/scroll-container";

export function EditColumnsButton({ table }: { table: Table<any> }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      openPopover={isOpen}
      setOpenPopover={setIsOpen}
      content={
        <ScrollContainer className="max-h-[50vh]">
          <Command tabIndex={0} loop>
            <Command.List className="flex w-screen flex-col gap-1 p-1 text-sm focus-visible:outline-none sm:w-auto sm:min-w-[130px]">
              {table
                .getAllColumns()
                .filter((c) => c.getCanHide())
                .map((column) => (
                  <Command.Item
                    key={column.id}
                    className={cn(
                      "flex cursor-pointer select-none items-center gap-2 whitespace-nowrap rounded-md px-3 py-1.5",
                      "text-content-default data-[selected=true]:bg-bg-subtle",
                    )}
                    onSelect={() => column.toggleVisibility()}
                    role="menuitemcheckbox"
                    aria-checked={column.getIsVisible()}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-3.5 shrink-0 items-center justify-center rounded border",
                        column.getIsVisible()
                          ? "border-bg-inverted bg-bg-inverted text-content-inverted"
                          : "border-border-default",
                      )}
                    >
                      {column.getIsVisible() && (
                        <Check className="size-2.5" />
                      )}
                    </span>
                    {column.columnDef.header?.toString()}
                  </Command.Item>
                ))}
            </Command.List>
          </Command>
        </ScrollContainer>
      }
      align="end"
    >
      <Button
        type="button"
        className="size-9 shrink-0 whitespace-nowrap rounded-lg p-0"
        variant="outline"
        aria-label="Edit columns"
        icon={<Gear className="h-4 w-4 shrink-0" />}
      />
    </Popover>
  );
}
