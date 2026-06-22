import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/utils";
import { EmptyState } from "../empty-state";
import { Users } from "lucide-react";

describe("EmptyState", () => {
  it("renders title and description", () => {
    render(
      <EmptyState
        title="No items found"
        description="Try adjusting your search or filters."
      />
    );

    expect(screen.getByText("No items found")).toBeInTheDocument();
    expect(
      screen.getByText("Try adjusting your search or filters.")
    ).toBeInTheDocument();
  });

  it("renders action button when actionLabel and onAction are provided", () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        title="No leads"
        description="Create your first lead"
        actionLabel="Create Lead"
        onAction={onAction}
      />
    );

    const button = screen.getByRole("button", { name: /create lead/i });
    expect(button).toBeInTheDocument();
  });

  it("renders with icon", () => {
    render(
      <EmptyState
        title="No users"
        description="No users found"
        icon={Users}
      />
    );

    expect(screen.getByText("No users")).toBeInTheDocument();
  });
});
