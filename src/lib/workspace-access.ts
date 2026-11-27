import { WorkspaceRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const roleRank: Record<WorkspaceRole, number> = {
  OWNER: 3,
  ADMIN: 2,
  MEMBER: 1,
};

export class WorkspaceAccessError extends Error {
  constructor(message = "You do not have access to this workspace.") {
    super(message);
    this.name = "WorkspaceAccessError";
  }
}

export async function requireWorkspaceRole(
  userId: string,
  organizationId: string,
  minimumRole: WorkspaceRole = WorkspaceRole.MEMBER,
) {
  const membership = await prisma.membership.findUnique({
    where: { userId_organizationId: { userId, organizationId } },
  });

  if (!membership || roleRank[membership.role] < roleRank[minimumRole]) {
    throw new WorkspaceAccessError();
  }

  return membership;
}
