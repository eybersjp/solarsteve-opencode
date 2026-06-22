import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/utils";
import { ConfirmDialog } from "../confirm-dialog";

describe("ConfirmDialog", () => {
  it("renders title and description when open", () => {
    render(
      <ConfirmDialog
        open={true}
        onOpenChange={vi.fn()}
        title="Delete Item"
        description="Are you sure you want to delete this item?"
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByText("Delete Item")).toBeInTheDocument();
    expect(
      screen.getByText("Are you sure you want to delete this item?")
    ).toBeInTheDocument();
  });

  it("renders confirm and cancel buttons", () => {
    render(
      <ConfirmDialog
        open={true}
        onOpenChange={vi.fn()}
        title="Confirm"
        description="Test description"
        confirmLabel="Yes, delete"
        cancelLabel="Cancel"
        onConfirm={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: /yes, delete/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /cancel/i })
    ).toBeInTheDocument();
  });

  it("renders destructive variant button", () => {
    render(
      <ConfirmDialog
        open={true}
        onOpenChange={vi.fn()}
        title="Delete"
        description="Permanently delete?"
        variant="destructive"
        confirmLabel="Delete"
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });
});
