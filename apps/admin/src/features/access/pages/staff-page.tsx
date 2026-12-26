import { useMemo, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

import {
  Badge,
  Button,
  IconButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { i18nText } from '@lumen/utils';

import type { StaffListParams, StaffMember } from '@/services/access';
import { DataTable } from '@/shared/components/data-table/data-table';
import type { DataTableColumn } from '@/shared/components/data-table/data-table.types';
import { ConfirmActionDialog } from '@/shared/components/dialogs/confirm-action-dialog';
import { PageHeader } from '@/shared/components/page-header';
import { Permission, RouteEnum } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import {
  DEFAULT_TABLE_PAGE,
  type TablePageSize,
} from '@/shared/utils/table-search';
import { getAccountId, useLanguageStore, useSessionStore } from '@/store';

import { AssignRoleDialog } from '../components/assign-role-dialog';
import {
  useAdminRoles,
  useAssignRole,
  useRemoveRole,
  useStaffList,
} from '../hooks';

export interface StaffSearchState {
  search: string;
  roleId?: string;
  page: number;
  limit: TablePageSize;
}

export function StaffPage() {
  const t = useTranslations('Access');
  const locale = useLanguageStore((state) => state.locale);
  const accessToken = useSessionStore((state) => state.accessToken);
  const currentUserId = getAccountId(accessToken);
  const can = useCan();
  usePageTitle(t('staff.title'));

  const searchState = useSearch({ from: '/staff/staff' });
  const navigate = useNavigate();

  const [assignOpen, setAssignOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{
    userId: string;
    roleId: string;
    label: string;
    roleName: string;
  } | null>(null);

  const rolesQuery = useAdminRoles();
  const roles = rolesQuery.data ?? [];
  const canAssign = can(Permission.ROLE_ASSIGN);

  const filterParams: StaffListParams = useMemo(
    () => ({
      search: searchState.search || undefined,
      roleId: searchState.roleId,
    }),
    [searchState],
  );

  const staffQuery = useStaffList({
    ...filterParams,
    page: searchState.page,
    limit: searchState.limit,
  });

  const assignMutation = useAssignRole();
  const removeMutation = useRemoveRole();

  const updateSearch = (patch: Partial<StaffSearchState>, replace = false) => {
    void navigate({
      to: RouteEnum.STAFF,
      search: {
        ...searchState,
        ...patch,
      },
      replace,
    });
  };

  const columns: DataTableColumn<StaffMember>[] = useMemo(
    () => [
      {
        id: 'person',
        header: t('staff.columns.person'),
        cell: (member) => (
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">
                {member.fullName || t('staff.noName')}
              </span>
              {member.isLocked && (
                <Badge variant="destructive" size="sm">
                  {t('staff.lockedBadge')}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{member.email}</p>
          </div>
        ),
      },
      {
        id: 'roles',
        header: t('staff.columns.roles'),
        cell: (member) => {
          const isSelf = Boolean(
            currentUserId && member.userId === currentUserId,
          );
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {member.roles.map((role) => {
                const roleLabel = i18nText(role.name, locale);
                return (
                  <span
                    key={role.id}
                    className="inline-flex items-center gap-1"
                  >
                    <Badge variant="secondary" size="sm">
                      {roleLabel}
                    </Badge>
                    {canAssign && !isSelf && (
                      <IconButton
                        type="button"
                        size="icon-compact"
                        aria-label={t('staff.removeRoleAria', {
                          role: roleLabel,
                        })}
                        onClick={() =>
                          setRemoveTarget({
                            userId: member.userId,
                            roleId: role.id,
                            label: member.fullName || member.email,
                            roleName: roleLabel,
                          })
                        }
                      >
                        <Icons name="x" className="size-3.5" />
                      </IconButton>
                    )}
                  </span>
                );
              })}
            </div>
          );
        },
      },
    ],
    [canAssign, currentUserId, locale, t],
  );

  const items = staffQuery.data?.items ?? [];
  const total = staffQuery.data?.meta.totalItems ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('staff.title')}
        actions={
          canAssign && (
            <Button
              type="button"
              size="compact"
              onClick={() => setAssignOpen(true)}
            >
              <Icons name="plus" className="size-4" />
              {t('staff.assignButton')}
            </Button>
          )
        }
      />

      <DataTable
        items={items}
        getRowId={(member) => member.userId}
        columns={columns}
        renderMobileRow={(member) => {
          const isSelf = Boolean(
            currentUserId && member.userId === currentUserId,
          );
          return (
            <div className="space-y-2">
              <div>
                <p className="font-medium text-foreground">
                  {member.fullName || t('staff.noName')}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {member.email}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {member.roles.map((role) => {
                  const roleLabel = i18nText(role.name, locale);
                  return (
                    <span
                      key={role.id}
                      className="inline-flex items-center gap-1"
                    >
                      <Badge variant="secondary" size="sm">
                        {roleLabel}
                      </Badge>
                      {canAssign && !isSelf && (
                        <IconButton
                          type="button"
                          size="icon-compact"
                          aria-label={t('staff.removeRoleAria', {
                            role: roleLabel,
                          })}
                          onClick={() =>
                            setRemoveTarget({
                              userId: member.userId,
                              roleId: role.id,
                              label: member.fullName || member.email,
                              roleName: roleLabel,
                            })
                          }
                        >
                          <Icons name="x" className="size-3.5" />
                        </IconButton>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        }}
        total={total}
        page={searchState.page}
        limit={searchState.limit}
        search={searchState.search}
        filter={filterParams}
        filterKey={JSON.stringify(filterParams)}
        activeFilterCount={searchState.roleId ? 1 : 0}
        isLoading={staffQuery.isLoading}
        isFetching={staffQuery.isFetching}
        error={staffQuery.error}
        onRetry={() => void staffQuery.refetch()}
        onSearchChange={(nextSearch) =>
          updateSearch({ search: nextSearch, page: DEFAULT_TABLE_PAGE }, true)
        }
        onPageChange={(nextPage) => updateSearch({ page: nextPage })}
        onLimitChange={(nextLimit) =>
          updateSearch({ limit: nextLimit, page: DEFAULT_TABLE_PAGE })
        }
        onClearFilters={() =>
          updateSearch({
            search: '',
            roleId: undefined,
            page: DEFAULT_TABLE_PAGE,
          })
        }
        filtersSlot={
          <Select
            value={searchState.roleId ?? 'ALL'}
            onValueChange={(value) =>
              updateSearch({
                roleId: !value || value === 'ALL' ? undefined : value,
                page: DEFAULT_TABLE_PAGE,
              })
            }
          >
            <SelectTrigger size="compact" aria-label={t('staff.roleLabel')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">{t('staff.allRoles')}</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  {i18nText(role.name, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        searchPlaceholder={t('staff.searchPlaceholder')}
      />

      <AssignRoleDialog
        open={assignOpen}
        onOpenChange={setAssignOpen}
        roles={roles}
        isPending={assignMutation.isPending}
        onAssign={async (email, roleId) => {
          await assignMutation.mutateAsync({ email, roleId });
          toast.success(t('staff.assigned'));
        }}
      />

      <ConfirmActionDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title={t('staff.removeConfirmTitle', {
          role: removeTarget?.roleName ?? '',
          person: removeTarget?.label ?? '',
        })}
        confirmLabel={t('staff.removeAction')}
        isPending={removeMutation.isPending}
        onConfirm={() => {
          if (!removeTarget) return;
          void removeMutation
            .mutateAsync({
              userId: removeTarget.userId,
              roleId: removeTarget.roleId,
            })
            .then(() => {
              setRemoveTarget(null);
              toast.success(t('staff.removed'));
            });
        }}
      />
    </div>
  );
}
