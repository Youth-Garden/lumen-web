import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

import { getApiErrorCode } from '@lumen/shared-api';
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Label,
  Skeleton,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { i18nText } from '@lumen/utils';

import { AccessErrorCode, type AdminRole } from '@/services/access';
import { ConfirmActionDialog } from '@/shared/components/dialogs/confirm-action-dialog';
import { VersionConflictDialog } from '@/shared/components/dialogs/version-conflict-dialog';
import { ErrorView } from '@/shared/components/error-view';
import { PageHeader } from '@/shared/components/page-header';
import { Permission } from '@/shared/enums';
import { useCan, usePageTitle, usePermissionName } from '@/shared/hooks';
import { useLanguageStore } from '@/store';

import { CreateRoleDialog } from '../components/create-role-dialog';
import { RoleSaveConfirmDialog } from '../components/role-save-confirm-dialog';
import {
  useAdminRoles,
  useCreateRole,
  useDeleteRole,
  usePermissionCatalog,
  useUpdateRole,
} from '../hooks';
import {
  countUnsavedRoleChanges,
  diffPermissions,
  isRoleDraftDirty,
  roleToDraft,
  togglePermissionWithReadDependency,
  type RoleDraft,
} from '../utils/role-editor.utils';

export function RolesPage() {
  const t = useTranslations('Access');
  const locale = useLanguageStore((state) => state.locale);
  const can = useCan();
  const formatPermission = usePermissionName();
  usePageTitle(t('roles.title'));

  const rolesQuery = useAdminRoles();
  const catalogQuery = usePermissionCatalog();
  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole();
  const deleteRoleMutation = useDeleteRole();

  const roles = rolesQuery.data ?? [];
  const catalog = catalogQuery.data ?? [];

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draftsByRoleId, setDraftsByRoleId] = useState<
    Record<string, RoleDraft>
  >({});
  const [createOpen, setCreateOpen] = useState(false);
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [conflictOpen, setConflictOpen] = useState(false);

  const allCatalogPermissions = useMemo(
    () => new Set(catalog.flatMap((group) => group.permissions)),
    [catalog],
  );

  const activeRole: AdminRole | null =
    roles.find((role) => role.id === selectedRoleId) ?? roles[0] ?? null;

  const activeDraft: RoleDraft | null = activeRole
    ? (draftsByRoleId[activeRole.id] ?? roleToDraft(activeRole))
    : null;

  const canCreate = can(Permission.ROLE_CREATE);
  const canUpdate = can(Permission.ROLE_UPDATE);
  const canDelete = can(Permission.ROLE_DELETE);
  const isActiveEditable = Boolean(
    activeRole && !activeRole.isProtected && canUpdate,
  );
  const isActiveDirty = Boolean(
    activeRole && isRoleDraftDirty(activeRole, draftsByRoleId[activeRole.id]),
  );
  const unsavedRoleCount = countUnsavedRoleChanges(roles, draftsByRoleId);

  const permissionDiff = useMemo(() => {
    if (!activeRole || !activeDraft) return { added: [], removed: [] };
    return diffPermissions(activeRole.permissions, activeDraft.permissions);
  }, [activeRole, activeDraft]);

  const updateActiveDraft = (patch: Partial<RoleDraft>) => {
    if (!activeRole || !activeDraft) return;
    setDraftsByRoleId((prev) => ({
      ...prev,
      [activeRole.id]: { ...activeDraft, ...patch },
    }));
  };

  const handleConfirmSave = async () => {
    if (!activeRole || !activeDraft) return;
    try {
      await updateRoleMutation.mutateAsync({
        id: activeRole.id,
        payload: {
          name: {
            en: activeDraft.nameEn.trim(),
            vi: activeDraft.nameVi.trim(),
          },
          description:
            activeDraft.descriptionEn.trim() || activeDraft.descriptionVi.trim()
              ? {
                  en: activeDraft.descriptionEn.trim(),
                  vi: activeDraft.descriptionVi.trim(),
                }
              : null,
          permissions: activeDraft.permissions,
          version: activeRole.version,
        },
      });
      setSaveConfirmOpen(false);
      setDraftsByRoleId((prev) => {
        const next = { ...prev };
        delete next[activeRole.id];
        return next;
      });
      toast.success(t('roles.saved'));
    } catch (error) {
      if (getApiErrorCode(error) === AccessErrorCode.ROLE_VERSION_CONFLICT) {
        setSaveConfirmOpen(false);
        setConflictOpen(true);
      }
    }
  };

  const handleDelete = async () => {
    if (!activeRole) return;
    await deleteRoleMutation.mutateAsync(activeRole.id);
    setDeleteOpen(false);
    setSelectedRoleId(null);
    toast.success(t('roles.deleted'));
  };

  if (rolesQuery.isLoading || catalogQuery.isLoading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (rolesQuery.error || catalogQuery.error) {
    return (
      <ErrorView
        onRetry={() => {
          void rolesQuery.refetch();
          void catalogQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('roles.title')}
        actions={
          canCreate && (
            <div className="hidden md:block">
              <Button
                type="button"
                size="compact"
                onClick={() => setCreateOpen(true)}
              >
                <Icons name="plus" className="size-4" />
                {t('roles.createButton')}
              </Button>
            </div>
          )
        }
      />

      <div className="space-y-1 md:hidden">
        <p className="text-xs text-muted-foreground">
          {t('roles.narrowScreenNotice')}
        </p>
        {unsavedRoleCount > 0 && (
          <p role="status" className="text-xs font-medium text-warning">
            {t('roles.narrowUnsavedNotice', { count: unsavedRoleCount })}
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <ul className="space-y-1">
          {roles.map((role) => {
            const isSelected = activeRole?.id === role.id;
            const dirty = isRoleDraftDirty(role, draftsByRoleId[role.id]);
            return (
              <li key={role.id}>
                <button
                  type="button"
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <span className="truncate font-medium">
                    {i18nText(role.name, locale)}
                    {dirty ? ' •' : ''}
                  </span>
                  <span className="text-xs tabular-nums opacity-80">
                    {role.memberCount}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {activeRole && activeDraft && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">
                    {i18nText(activeRole.name, locale)}
                  </h2>
                  {activeRole.isProtected && (
                    <Badge variant="secondary" size="sm">
                      {t('roles.protectedBadge')}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('roles.memberCount', { count: activeRole.memberCount })}
                </p>
              </div>

              <div className="hidden items-center gap-2 md:flex">
                {canDelete && !activeRole.isProtected && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="compact"
                    disabled={activeRole.memberCount > 0}
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Icons name="trash-2" className="size-4" />
                    {t('roles.deleteButton')}
                  </Button>
                )}
                {isActiveEditable && isActiveDirty && (
                  <Button
                    type="button"
                    size="compact"
                    onClick={() => setSaveConfirmOpen(true)}
                  >
                    {t('roles.saveButton')}
                  </Button>
                )}
              </div>
            </div>

            {isActiveEditable && (
              <div className="hidden gap-3 md:grid md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>{t('roles.nameEn')}</Label>
                  <Input
                    lang="en"
                    size="compact"
                    value={activeDraft.nameEn}
                    onChange={(event) =>
                      updateActiveDraft({ nameEn: event.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{t('roles.nameVi')}</Label>
                  <Input
                    lang="vi"
                    size="compact"
                    value={activeDraft.nameVi}
                    onChange={(event) =>
                      updateActiveDraft({ nameVi: event.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <div className="hidden space-y-4 md:block">
              {catalog.map((group) => (
                <div
                  key={group.group}
                  className="space-y-2 border-b border-border pb-4 last:border-b-0"
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {group.group}
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {group.permissions.map((perm) => {
                      const checked = activeDraft.permissions.includes(perm);
                      return (
                        <label
                          key={perm}
                          className="flex items-center gap-2 text-sm text-foreground"
                        >
                          <Checkbox
                            checked={checked}
                            disabled={!isActiveEditable}
                            onCheckedChange={(nextChecked) =>
                              updateActiveDraft({
                                permissions: togglePermissionWithReadDependency(
                                  activeDraft.permissions,
                                  perm,
                                  Boolean(nextChecked),
                                  allCatalogPermissions,
                                ),
                              })
                            }
                          />
                          <span>{formatPermission(perm as Permission)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 md:hidden">
              {catalog.map((group) => {
                const granted = group.permissions.filter((perm) =>
                  activeDraft.permissions.includes(perm),
                );
                if (granted.length === 0) return null;
                return (
                  <div key={group.group} className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {group.group}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {granted.map((perm) => (
                        <Badge key={perm} variant="secondary" size="sm">
                          {formatPermission(perm as Permission)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        isPending={createRoleMutation.isPending}
        onCreate={async (input) => {
          const created = await createRoleMutation.mutateAsync({
            name: { en: input.nameEn, vi: input.nameVi },
            description:
              input.descriptionEn || input.descriptionVi
                ? { en: input.descriptionEn, vi: input.descriptionVi }
                : null,
            permissions: [],
          });
          setSelectedRoleId(created.id);
          toast.success(t('roles.created'));
        }}
      />

      {activeRole && (
        <RoleSaveConfirmDialog
          open={saveConfirmOpen}
          onOpenChange={setSaveConfirmOpen}
          roleName={i18nText(activeRole.name, locale)}
          memberCount={activeRole.memberCount}
          added={permissionDiff.added}
          removed={permissionDiff.removed}
          isPending={updateRoleMutation.isPending}
          onConfirm={() => void handleConfirmSave()}
        />
      )}

      <ConfirmActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('roles.deleteConfirmTitle', {
          name: activeRole ? i18nText(activeRole.name, locale) : '',
        })}
        confirmLabel={t('roles.deleteButton')}
        isPending={deleteRoleMutation.isPending}
        onConfirm={() => void handleDelete()}
      />

      <VersionConflictDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        isLoadingLatest={rolesQuery.isFetching}
        onLoadLatest={() => {
          if (activeRole) {
            setDraftsByRoleId((prev) => {
              const next = { ...prev };
              delete next[activeRole.id];
              return next;
            });
          }
          void rolesQuery.refetch().then(() => setConflictOpen(false));
        }}
      />
    </div>
  );
}
