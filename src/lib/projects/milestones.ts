export interface DefaultMilestone {
  title: string;
  description: string;
}

export const DEFAULT_MILESTONES: DefaultMilestone[] = [
  { title: "Deposit / Approval", description: "Customer deposit received and project approved" },
  { title: "Engineering & Final Design", description: "Final system design completed and approved" },
  { title: "Procurement", description: "Materials and equipment ordered" },
  { title: "Installation", description: "On-site installation in progress" },
  { title: "Commissioning", description: "System commissioned and tested" },
  { title: "Handover", description: "System handed over to customer" },
];
