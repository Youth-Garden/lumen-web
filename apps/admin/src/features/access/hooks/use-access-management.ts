import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  accessKeys,
  accessService,
  type AssignRolePayload,
  type AuditLogParams,
  type RoleWritePayload,
  type StaffListParams,
} from '@/services/access';

export function usePermissionCatalog() {
  return useQuery({
    queryKey: accessKeys.permissions(),
    queryFn: () => accessService.getPermissions().then((res) => res.data),
  });
}

export function useAdminRoles() {
  return useQuery({
    queryKey: accessKeys.roles(),
    queryFn: () => accessService.getRoles().then((res) => res.data),
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RoleWritePayload) =>
      accessService.createRole(payload).then((res) => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accessKeys.roles() });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RoleWritePayload }) =>
      accessService.updateRole(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accessKeys.roles() });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => accessService.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accessKeys.roles() });
    },
  });
}

export function useStaffList(params: StaffListParams) {
  return useQuery({
    queryKey: accessKeys.staff(params),
    queryFn: () => accessService.getStaff(params).then((res) => res.data),
    placeholderData: (previous) => previous,
  });
}

export function useAssignRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignRolePayload) =>
      accessService.assignRole(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accessKeys.staffLists() });
      queryClient.invalidateQueries({ queryKey: accessKeys.roles() });
    },
  });
}

export function useRemoveRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      accessService.removeRole(userId, roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accessKeys.staffLists() });
      queryClient.invalidateQueries({ queryKey: accessKeys.roles() });
    },
  });
}

export function useAuditLogs(params: AuditLogParams) {
  return useQuery({
    queryKey: accessKeys.auditLogs(params),
    queryFn: () => accessService.getAuditLogs(params).then((res) => res.data),
    placeholderData: (previous) => previous,
  });
}
