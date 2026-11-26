"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useDecide, useReview, useReviewers, type Decision } from "@/lib/ecl/runs";
import { useDefaults } from "@/lib/ecl/setup";
import type { EclRun as Run } from "@/lib/ecl/types";

function Dialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  value,
  onChange,
  confirm,
  disabled,
  onConfirm,
  loading,
  extra,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  confirm: string;
  disabled?: boolean;
  onConfirm: () => void;
  loading?: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      showTitle
    >
      <p className="px-4 pb-3 text-sm text-content-default">{description}</p>
      {extra}
<div className="flex flex-col gap-1.5 px-4 pb-4">
        <label
          htmlFor="review-note"
          className="text-sm font-medium text-content-emphasis"
        >
          {label}
        </label>
        <Textarea
          id="review-note"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={2000}
          rows={4}
        />
      </div>
      <div className="flex justify-end gap-2 border-t border-border-subtle bg-bg-muted px-4 py-3">
        <Button
          variant="secondary"
          size="sm"
          text="Cancel"
          className="w-fit"
          onClick={() => onOpenChange(false)}
        />
        <Button
          variant="brand"
          size="sm"
          text={confirm}
          className="w-fit"
          disabled={disabled}
          loading={loading}
          onClick={onConfirm}
        />
      </div>
    </Modal>
  );
}

/**
 * Sticky review bar (maker-checker, POST /ecl/runs/:id/review/*). needs-review: the preparer submits to a reviewer,
 * a reviewer returns or signs off (never their own run); returned: the preparer resubmits. Anyone involved can comment.
 */
export function SignOffBar({
  run,
  self,
  canReview,
  canPrepare,
}: {
  run: Run;
  self: boolean;
  canReview: boolean;
  canPrepare: boolean;
}) {
  const [open, setOpen] = useState<null | Decision>(null);
  const [text, setText] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const decide = useDecide(run.id);
  const review = useReview(run.id);
  const reviewers = useReviewers(run.id, canPrepare && self);
  const defaults = useDefaults();
  const def = defaults.data?.reviewerId;
  const pick = reviewerId || (def && reviewers.data?.some((r) => r.id === def) ? def : "-"); // workspace default reviewer (Setup, Templates & defaults)
  // The API decides segregation of duties (canSignOff); fall back to "not my run" until it answers.
  const canSign = canReview && (review.data?.canSignOff ?? !self);
  const act = (d: Decision, msg: string) =>
    decide.mutate(
      { d, comment: text.trim(), reviewerId: d === "submit" && pick !== "-" ? pick : undefined },
      {
        onSuccess: () => {
          toast.success(msg);
          setOpen(null);
          setText("");
        },
        onError: (e) => toast.error(e.message),
      },
    );
  const comment = (canPrepare || canReview) && (
    <>
      <Button variant="secondary" size="sm" text="Comment" className="w-fit" onClick={() => setOpen("comment")} />
      <Dialog
        open={open === "comment"}
        onOpenChange={(o) => { setOpen(o ? "comment" : null); if (!o) setText(""); }}
        title={`Comment on ${run.name}`}
        description="Shown in the review history and the audit log."
        label="Comment (required)"
        value={text}
        onChange={setText}
        confirm="Add comment"
        loading={decide.isPending}
        disabled={text.trim().length < 3}
        onConfirm={() => act("comment", "Comment added")}
      />
    </>
  );
  const set = (d: Decision) => (o: boolean) => {
    setOpen(o ? d : null);
    if (!o) setText("");
  };
  const bar =
    "sticky bottom-0 z-10 flex items-center gap-2 rounded-xl border border-border-subtle bg-bg-default/95 px-4 py-3 shadow-sm backdrop-blur";

  if (run.status === "returned") {
    if (!canPrepare) return null;
    return (
      <div className={bar}>
        <p className="hidden flex-1 text-sm text-content-default sm:block">
          Returned for changes. Fix the inputs with a rerun, or resubmit with a
          note if nothing needs to change.
        </p>
        {comment}
        <Button
          variant="brand"
          size="sm"
          text="Resubmit for sign off"
          className="w-fit"
          onClick={() => setOpen("resubmit")}
        />
        <Dialog
          open={open === "resubmit"}
          onOpenChange={set("resubmit")}
          title={`Resubmit ${run.name}?`}
          description="Reviewers are notified."
          label="Note for the reviewer (optional)"
          value={text}
          onChange={setText}
          confirm="Resubmit"
          loading={decide.isPending}
          onConfirm={() => act("resubmit", `${run.name} resubmitted`)}
        />
      </div>
    );
  }
  // A reviewer who prepared the run is a maker here: they submit to someone else and never see sign off (original review.py).
  if (!canReview || self)
    return (
      <div className={bar}>
        <p className="flex-1 text-sm text-content-subtle">
          {review.data?.reviewer ? `Waiting for ${review.data.reviewer} to sign off.` : "Waiting for a reviewer to sign off."}
        </p>
        {comment}
        {self && canPrepare && (
          <Button variant="brand" size="sm" text="Submit for sign off" className="w-fit" onClick={() => setOpen("submit")} />
        )}
        <Dialog
          open={open === "submit"}
          onOpenChange={(o) => { setOpen(o ? "submit" : null); if (!o) setText(""); }}
          title={`Submit ${run.name} for sign off?`}
          description="The reviewer you pick (or every reviewer) is notified."
          label="Note for the reviewer (optional)"
          value={text}
          onChange={setText}
          confirm="Submit"
          loading={decide.isPending}
          onConfirm={() => act("submit", `${run.name} submitted`)}
          extra={
            <label className="flex flex-col gap-1.5 px-4 pb-3 text-sm font-medium text-content-emphasis">
              Reviewer
              <Select value={pick} onChange={(e) => setReviewerId(e.target.value)}>
                <option value="-">Any reviewer</option>
                {(reviewers.data ?? []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </label>
          }
        />
      </div>
    );
  return (
    <div className={bar}>
      <p className="hidden flex-1 text-sm text-content-default sm:block">
        {self
          ? "You prepared this run, so someone else must sign it off."
          : `Prepared by ${run.createdBy} · waiting for your sign off`}
      </p>
      {comment}
      <Button
        variant="secondary"
        size="sm"
        text="Return"
        className="w-fit"
        disabled={!canSign}
        onClick={() => setOpen("return")}
      />
      <Button
        variant="brand"
        size="sm"
        text="Approve & sign off"
        className="w-fit"
        disabledTooltip={
          !canSign ? "You can't sign off a run you prepared." : undefined
        }
        onClick={() => setOpen("sign-off")}
      />
      <Dialog
        open={open === "return"}
        onOpenChange={set("return")}
        title={`Return ${run.name}?`}
        description={`${run.createdBy} gets your reason and can resubmit.`}
        label="Reason (required)"
        value={text}
        onChange={setText}
        confirm="Return run"
        loading={decide.isPending}
        disabled={text.trim().length < 3}
        onConfirm={() =>
          act("return", `${run.name} returned to ${run.createdBy}`)
        }
      />
      <Dialog
        open={open === "sign-off"}
        onOpenChange={set("sign-off")}
        title={`Sign off ${run.name}?`}
        description="Signed off figures are locked: they can't be edited, recomputed or deleted."
        label="Note (optional, shown in audit)"
        value={text}
        onChange={setText}
        confirm="Sign off"
        loading={decide.isPending}
        onConfirm={() => act("sign-off", `${run.name} signed off`)}
      />
    </div>
  );
}
