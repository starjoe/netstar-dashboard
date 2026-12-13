import Button from "@components/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/DropdownMenu";
import { notify } from "@components/Notification";
import { useApiCall } from "@utils/api";
import { isNetBirdCloud } from "@utils/netbird";
import {
  Ban,
  KeyRound,
  MoreVertical,
  ShieldCheck,
  Trash2,
  UndoIcon,
  UserPen,
  XCircle,
} from "lucide-react";
import * as React from "react";
import { useMemo } from "react";
import { useSWRConfig } from "swr";
import { useDialog } from "@/contexts/DialogProvider";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useLocale } from "@/i18n/locale";
import { User } from "@/interfaces/User";
import { LocalActionsContext } from "@/modules/users/LocalPasswordReset";
import { UserResendInviteButton } from "@/modules/users/UserResendInviteButton";

type Props = {
  user: User;
  serviceUser?: boolean;
};
export default function UserActionCell({
  user,
  serviceUser = false,
}: Readonly<Props>) {
  const { t } = useLocale();

  const { confirm } = useDialog();
  const { permission } = usePermissions();
  const getAction = React.useContext(LocalActionsContext);
  const openReset = getAction(user, "local_password_reset");
  const editProfile = getAction(user, "local_profile_edit");
  const resetMfa = getAction(user, "local_mfa_reset");
  const userRequest = useApiCall<User>("/users");
  const { mutate } = useSWRConfig();

  const deleteUser = async () => {
    const name = user.name || "User";
    notify({
      title: t("'{value}' deleted", { value: name }),
      description: t("User was successfully deleted."),
      promise: userRequest.del("", `/${user.id}`).then(() => {
        mutate(`/users?service_user=${serviceUser}`);
      }),
      loadingMessage: t("Deleting the user..."),
    });
  };

  const approveUser = async () => {
    const name = user.name || "User";
    notify({
      title: t("'{value}' approved", { value: name }),
      description: t("User was successfully approved."),
      promise: userRequest.post({}, `/${user.id}/approve`).then(() => {
        mutate(`/users?service_user=${serviceUser}`);
      }),
      loadingMessage: t("Approving the user..."),
    });
  };

  const rejectUser = async () => {
    const name = user.name || "User";
    const choice = await confirm({
      title: t("Reject '{value}'?", { value: name }),
      description: t(
        "Rejecting this user will remove them from the account permanently. This action cannot be undone.",
      ),
      confirmText: t("Reject"),
      cancelText: t("Cancel"),
      type: "danger",
      maxWidthClass: "max-w-md",
    });
    if (!choice) return;

    notify({
      title: t("'{value}' rejected", { value: name }),
      description: t("User was successfully rejected and removed."),
      promise: userRequest.del("", `/${user.id}/reject`).then(() => {
        mutate(`/users?service_user=${serviceUser}`);
      }),

      loadingMessage: t("Rejecting the user..."),
    });
  };

  const openDeleteConfirm = async () => {
    const name = user.name || "User";
    const choice = await confirm({
      title: t("Delete '{value}'?", { value: name }),
      description: t(
        "Deleting this user will remove their devices and remove dashboard access. This action cannot be undone.",
      ),
      confirmText: t("Delete"),
      cancelText: t("Cancel"),
      maxWidthClass: "max-w-md",
      type: "danger",
    });
    if (!choice) return;
    deleteUser().then();
  };

  const toggleBlocked = async () => {
    const name = user.name || "User";
    const blocked = !user.is_blocked;

    if (blocked) {
      const choice = await confirm({
        title: t("Block '{value}'?", { value: name }),
        description: t(
          "This action will immediately revoke the user's access and disconnect all of their active peers.",
        ),
        confirmText: t("Block"),
        cancelText: t("Cancel"),
        type: "danger",
      });
      if (!choice) return;
    }

    notify({
      title: blocked ? t("User blocked") : t("User unblocked"),
      description:
        name + " was successfully " + (blocked ? "blocked." : "unblocked."),
      promise: userRequest
        .put(
          {
            role: user.role,
            auto_groups: user.auto_groups,
            is_blocked: blocked,
          },
          `/${user.id}`,
        )
        .then(() => {
          mutate(`/users?service_user=${serviceUser}`);
        }),
      loadingMessage: blocked
        ? t("Blocking the user...")
        : t("Unblocking the user..."),
    });
  };

  const deleteDisabled = useMemo(() => {
    if (!permission.users.delete) return true;
    return user.is_current;
  }, [permission.users.delete, user.is_current]);

  const isPendingApproval = user.pending_approval;
  const canManageUsers = permission.users.update;
  const canShowBlock =
    !serviceUser && !user.is_current && user.role !== "owner";
  const blockDisabled = !canManageUsers;

  if (isPendingApproval) {
    return (
      <div className={"flex justify-end pr-4 items-center gap-2"}>
        {canManageUsers && (
          <>
            <Button
              variant={"secondary"}
              size={"xs"}
              onClick={(e) => {
                e.stopPropagation();
                approveUser();
              }}
              data-cy={"approve-user"}
            >
              {t("Approve")}
            </Button>
            <Button
              variant={"danger-outline"}
              size={"xs"}
              className={"!px-3"}
              onClick={(e) => {
                e.stopPropagation();
                rejectUser();
              }}
              data-cy={"reject-user"}
            >
              <XCircle size={14} />
              {t("Reject")}
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={"flex justify-end pr-4 items-center gap-2"}>
      {!serviceUser && isNetBirdCloud() && (
        <UserResendInviteButton user={user} />
      )}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          asChild={true}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
        >
          <Button
            variant={"secondary"}
            className={"!px-3"}
            aria-label={t("User actions")}
            data-testid={"user-actions"}
          >
            <MoreVertical size={16} className={"shrink-0"} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className={"w-auto"} align={"end"}>
          {!serviceUser && editProfile && (
            <DropdownMenuItem
              data-testid="edit-local-profile"
              onClick={(event) => {
                event.stopPropagation();
                editProfile();
              }}
            >
              <div className="flex gap-3 items-center">
                <UserPen size={14} />
                {t("Edit local profile")}
              </div>
            </DropdownMenuItem>
          )}
          {!serviceUser && openReset && (
            <DropdownMenuItem
              data-testid="reset-local-password"
              onClick={(event) => {
                event.stopPropagation();
                openReset();
              }}
            >
              <div className="flex gap-3 items-center">
                <KeyRound size={14} />
                {t("Reset password")}
              </div>
            </DropdownMenuItem>
          )}
          {!serviceUser && resetMfa && (
            <DropdownMenuItem
              data-testid="reset-local-mfa"
              onClick={(event) => {
                event.stopPropagation();
                resetMfa();
              }}
            >
              <div className="flex gap-3 items-center">
                <ShieldCheck size={14} />
                {t("Reset authenticator")}
              </div>
            </DropdownMenuItem>
          )}
          {canShowBlock && (
            <>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  toggleBlocked();
                }}
                disabled={blockDisabled}
                variant={user.is_blocked ? undefined : "danger"}
                data-cy={user.is_blocked ? "unblock-user" : "block-user"}
              >
                <div className={"flex gap-3 items-center"}>
                  {user.is_blocked ? (
                    <UndoIcon size={14} className={"shrink-0"} />
                  ) : (
                    <Ban size={14} className={"shrink-0"} />
                  )}
                  {user.is_blocked ? t("Unblock") : t("Block")}
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              openDeleteConfirm();
            }}
            disabled={deleteDisabled}
            variant={"danger"}
            data-cy={"delete-user"}
            data-testid={"delete-user"}
          >
            <div className={"flex gap-3 items-center"}>
              <Trash2 size={14} className={"shrink-0"} />
              {t("Delete")}
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
