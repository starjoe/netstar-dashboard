import Button from "@components/Button";
import Code from "@components/Code";
import { Modal, ModalContent, ModalFooter } from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import { useApiCall, useApiCallWithStatus } from "@utils/api";
import { isNetBirdCloud } from "@utils/netbird";
import { KeyRound } from "lucide-react";
import React, { createContext, useRef, useState } from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useUserProfile } from "@/contexts/UsersProvider";
import {
  type SelfhostCapabilities,
  useSelfhostCapabilities,
} from "@/hooks/useSelfhostCapabilities";
import { useLocale } from "@/i18n/locale";
import type { User } from "@/interfaces/User";
import { useAccount } from "@/modules/account/useAccount";
import { MemberDialog, SessionDialog } from "./LocalMemberDialogs";
import {
  canManageMember,
  isTemporaryPassword,
  type MemberCapability,
  type TemporaryPassword,
} from "./localPassword";

type Action = "local_password_reset" | "local_profile_edit" | "local_mfa_reset";
type OpenAction = (user: User, action: Action) => (() => void) | undefined;
export const LocalActionsContext = createContext<OpenAction>(() => undefined);
export const EndSessionsContext = createContext<(() => void) | undefined>(
  undefined,
);

export function LocalPasswordReset({
  users,
  children,
}: Readonly<{ users?: User[]; children: React.ReactNode }>) {
  const account = useAccount();
  const { loggedInUser } = useUserProfile();
  const { permission } = usePermissions();
  const [selection, setSelection] = useState<{
    scope: string;
    user: User;
    action: Action;
    editEmail: boolean;
  }>();
  const [sessionScope, setSessionScope] = useState<string>();
  const enabled =
    !isNetBirdCloud() &&
    !!account?.id &&
    !!loggedInUser?.id &&
    permission.users.update &&
    account.settings.embedded_idp_enabled === true &&
    !account.settings.local_auth_disabled;
  const scope = `users:${account?.id}:${loggedInUser?.id}`;
  const { data, error, isLoading, mutate } = useSelfhostCapabilities(
    enabled,
    scope,
  );
  const capabilities = useApiCall<SelfhostCapabilities>(
    "/selfhost/capabilities",
    true,
    { cache: "no-store" },
  );
  const available = enabled && !error && !isLoading ? data : undefined;
  const target =
    selection?.scope === scope && enabled ? selection.user : undefined;
  const eligible = (user: User, flag: MemberCapability, flags: unknown) =>
    canManageMember(
      flag,
      loggedInUser,
      user,
      enabled,
      flags,
      account?.settings.local_mfa_enabled === true,
    );
  const recheck = async (
    user: User,
    flag: MemberCapability,
    editEmail = false,
  ) => {
    const current = await capabilities.get().catch(() => undefined);
    await mutate(current, { revalidate: false });
    const member = users?.find((item) => item.id === user.id);
    return (
      !!member &&
      member.email === user.email &&
      eligible(member, flag, current) &&
      (!editEmail || eligible(member, "local_email_edit", current))
    );
  };
  const candidates =
    users?.filter((user) =>
      eligible(user, "local_session_revoke", available),
    ) ?? [];

  return (
    <LocalActionsContext.Provider
      value={(user, action) =>
        eligible(user, action, available)
          ? () =>
              setSelection({
                user,
                scope,
                action,
                editEmail: eligible(user, "local_email_edit", available),
              })
          : undefined
      }
    >
      <EndSessionsContext.Provider
        value={candidates.length ? () => setSessionScope(scope) : undefined}
      >
        {children}
      </EndSessionsContext.Provider>
      {target && selection?.action === "local_password_reset" && (
        <ResetDialog
          key={`${scope}:${target.id}`}
          user={target}
          onClose={() => setSelection(undefined)}
          recheck={() => recheck(target, "local_password_reset")}
        />
      )}
      {target && selection && selection.action !== "local_password_reset" && (
        <MemberDialog
          key={`${scope}:${target.id}:${selection.action}`}
          user={target}
          mfa={selection.action === "local_mfa_reset"}
          editEmail={selection.editEmail}
          onClose={() => setSelection(undefined)}
          recheck={(changingEmail) =>
            recheck(target, selection.action, changingEmail)
          }
        />
      )}
      {enabled && sessionScope === scope && (
        <SessionDialog
          key={scope}
          users={candidates}
          onClose={() => setSessionScope(undefined)}
          recheck={(user) => recheck(user, "local_session_revoke")}
        />
      )}
    </LocalActionsContext.Provider>
  );
}

function ResetDialog({
  user,
  onClose,
  recheck,
}: Readonly<{
  user: User;
  onClose: () => void;
  recheck: () => Promise<boolean>;
}>) {
  const { t, locale } = useLocale();
  const request = useApiCallWithStatus(
    `/selfhost/users/${encodeURIComponent(user.id)}/reset-password`,
  );
  const submitted = useRef(false);
  const mounted = useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"unavailable" | "unknown">();
  const [result, setResult] = useState<TemporaryPassword>();

  const reset = async () => {
    if (submitted.current) return;
    submitted.current = true;
    setBusy(true);
    try {
      if (!(await recheck())) {
        setFailure("unavailable");
        return;
      }
      if (!mounted.current) return;
      const { code, body } = await request.post({ expected_email: user.email });
      if (code === 200 && isTemporaryPassword(body)) {
        setResult(body);
        return;
      }
      setFailure("unknown");
    } catch {
      setFailure("unknown");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onOpenChange={(open) => !open && !busy && onClose()}>
      <ModalContent maxWidthClass="max-w-lg">
        <ModalHeader
          icon={<KeyRound size={18} />}
          color="netbird"
          title={result ? t("Temporary password") : t("Reset password")}
          description={user.email || user.name}
        />
        <div className="flex flex-col gap-4 px-8 pb-6 text-sm">
          {result ? (
            <>
              <Code
                codeToCopy={result.temporary_password}
                message={t("Temporary password copied")}
              >
                <Code.Line>{result.temporary_password}</Code.Line>
              </Code>
              <p role="status">
                {t(
                  "Shown once. Share it securely before {time}. The user must choose a new password and sign in again.",
                  { time: new Date(result.expires_at).toLocaleString(locale) },
                )}
              </p>
            </>
          ) : failure ? (
            <p role="alert">
              {failure === "unavailable"
                ? t("Password reset is unavailable. No reset request was sent.")
                : t(
                    "Reset could not be confirmed. Check the audit log before retrying.",
                  )}
            </p>
          ) : (
            <p>
              {t(
                "This will end local sign-ins and replace the current password with a one-time temporary password. MFA settings will stay unchanged.",
              )}
            </p>
          )}
        </div>
        <ModalFooter>
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            {result || failure ? t("Close") : t("Cancel")}
          </Button>
          {!result && !failure && (
            <Button
              variant="danger"
              disabled={busy}
              onClick={reset}
              data-testid="confirm-password-reset"
            >
              {t("Reset password")}
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
