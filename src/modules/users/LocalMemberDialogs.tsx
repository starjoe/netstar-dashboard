import Button from "@components/Button";
import { Checkbox } from "@components/Checkbox";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import { Modal, ModalContent, ModalFooter } from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import { useApiCallWithStatus } from "@utils/api";
import { LogOut, ShieldCheck, UserPen } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useSWRConfig } from "swr";
import { useLocale } from "@/i18n/locale";
import type { User } from "@/interfaces/User";
import { actionSucceeded, profileValid } from "./localPassword";

function useSubmission() {
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const submit = async (run: () => Promise<void>) => {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await run();
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return { busy, mounted, submit };
}

export function MemberDialog({
  user,
  mfa,
  editEmail,
  recheck,
  onClose,
}: Readonly<{
  user: User;
  mfa: boolean;
  editEmail: boolean;
  recheck: (changingEmail: boolean) => Promise<boolean>;
  onClose: () => void;
}>) {
  const { t } = useLocale();
  const { mutate } = useSWRConfig();
  const { busy, mounted, submit } = useSubmission();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const request = useApiCallWithStatus(
    `/selfhost/users/${encodeURIComponent(user.id)}/${
      mfa ? "reset-mfa" : "profile"
    }`,
  );
  const changedEmail =
    !mfa && email.trim().toLowerCase() !== user.email?.toLowerCase();
  const needsPassword = mfa || changedEmail;
  const disabled =
    busy ||
    (needsPassword && !password) ||
    (!mfa &&
      (!profileValid(name, email.trim()) ||
        (!changedEmail && name.trim() === user.name)));

  const save = () =>
    submit(async () => {
      if (disabled || saved) return;
      setError(undefined);
      try {
        if (!(await recheck(changedEmail))) {
          setError(t("Action unavailable. No request was sent."));
          return;
        }
        if (!mounted.current) return;
        const result = await request.post({
          expected_email: user.email,
          ...(mfa
            ? {}
            : {
                name: name.trim(),
                email: email.trim(),
                expected_name: user.name,
              }),
          ...(needsPassword ? { current_password: password } : {}),
        });
        if (actionSucceeded(result)) {
          setSaved(true);
          if (!mfa) void mutate("/users?service_user=false");
        } else if (result.code === 403 || result.code === 429) {
          setError(
            t("Check your password and permissions, then try again later."),
          );
        } else if (result.code === 409 || result.code === 400) {
          setError(
            mfa
              ? t("No active authenticator was found. Refresh the user list.")
              : t(
                  "Check the user details, pending resets and existing invitations.",
                ),
          );
        } else {
          setError(t("Could not confirm the change. Check the audit log."));
        }
      } catch {
        setError(t("Could not confirm the change. Check the audit log."));
      } finally {
        setPassword("");
      }
    });

  return (
    <Modal open onOpenChange={(open) => !open && !busy && onClose()}>
      <ModalContent maxWidthClass="max-w-lg">
        <ModalHeader
          icon={mfa ? <ShieldCheck size={18} /> : <UserPen size={18} />}
          title={mfa ? t("Reset authenticator") : t("Edit local profile")}
          description={user.email}
        />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="flex flex-col gap-5 px-8 pb-6 text-sm">
            {saved ? (
              <p role="status">
                {mfa
                  ? t("Local authenticator reset")
                  : t("Local profile updated")}
              </p>
            ) : (
              <>
                {mfa ? (
                  <p>
                    {t(
                      "Verify the user's identity first. This ends their sessions and requires a new authenticator at next sign-in. Their password stays the same.",
                    )}
                  </p>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="local-name">{t("User Name")}</Label>
                      <Input
                        id="local-name"
                        value={name}
                        autoComplete="off"
                        required
                        disabled={busy}
                        onChange={(event) => setName(event.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="local-email">{t("Sign-in email")}</Label>
                      <Input
                        id="local-email"
                        type="email"
                        value={email}
                        autoComplete="off"
                        required
                        disabled={busy || !editEmail}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    </div>
                    {changedEmail && (
                      <p>
                        {t(
                          "Changing the email ends local sessions. The user must sign in with the new address.",
                        )}
                      </p>
                    )}
                  </>
                )}
                {needsPassword && (
                  <div>
                    <Label htmlFor="owner-password">
                      {t("Your current password")}
                    </Label>
                    <Input
                      id="owner-password"
                      type="password"
                      autoComplete="current-password"
                      value={password}
                      required
                      disabled={busy}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </div>
                )}
                {error && (
                  <p role="alert" className="text-red-500">
                    {error}
                  </p>
                )}
              </>
            )}
          </div>
          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={onClose}
            >
              {saved ? t("Close") : t("Cancel")}
            </Button>
            {!saved && (
              <Button
                type="submit"
                variant={needsPassword ? "danger" : "primary"}
                disabled={disabled}
                data-testid="confirm-local-action"
              >
                {mfa ? t("Reset authenticator") : t("Save")}
              </Button>
            )}
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}

export function SessionDialog({
  users,
  onClose,
  recheck,
}: Readonly<{
  users: User[];
  onClose: () => void;
  recheck: (user: User) => Promise<boolean>;
}>) {
  const { t } = useLocale();
  const { busy, mounted, submit } = useSubmission();
  const request = useApiCallWithStatus("/selfhost/users");
  const [members] = useState(users);
  const [selected, setSelected] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  const [review, setReview] = useState(false);
  const [result, setResult] = useState<{ ended: number; failed: User[] }>();
  const rows = review
    ? selected
    : members.filter((user) =>
        `${user.name} ${user.email} ${user.role}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      );
  const endSessions = () =>
    submit(async () => {
      const failed: User[] = [];
      let ended = 0;
      for (const [index, user] of selected.entries()) {
        if (!mounted.current) return;
        try {
          if (!(await recheck(user))) {
            failed.push(...selected.slice(index));
            break;
          }
          if (!mounted.current) return;
          const response = await request.post(
            { expected_email: user.email },
            `/${encodeURIComponent(user.id)}/revoke-sessions`,
          );
          if (actionSucceeded(response)) ended++;
          else if (response.code === 409) failed.push(user);
          else {
            failed.push(...selected.slice(index));
            break;
          }
        } catch {
          failed.push(...selected.slice(index));
          break;
        }
      }
      setResult({ ended, failed });
    });

  return (
    <Modal open onOpenChange={(open) => !open && !busy && onClose()}>
      <ModalContent maxWidthClass="max-w-lg">
        <ModalHeader
          icon={<LogOut size={18} />}
          title={t("End sessions")}
          description={t(
            "Sign out up to 25 local users. Passwords, personal tokens and device tunnels stay active.",
          )}
        />
        <div className="flex flex-col gap-4 px-8 pb-6 text-sm">
          {result ? (
            <>
              <p role="status">
                {t("Signed out {count}. Unconfirmed or skipped {failed}.", {
                  count: result.ended,
                  failed: result.failed.length,
                })}
              </p>
              {result.failed.length > 0 && (
                <ul className="max-h-48 overflow-auto break-all">
                  {result.failed.map((user) => (
                    <li key={user.id}>{user.email}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <>
              {!review && (
                <Input
                  type="search"
                  placeholder={t("Search by name, email or role...")}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              )}
              <div className="max-h-60 overflow-auto">
                {rows.map((user) => (
                  <label key={user.id} className="flex items-center gap-3 py-2">
                    {!review && (
                      <Checkbox
                        checked={selected.includes(user)}
                        aria-label={user.email}
                        disabled={
                          selected.length >= 25 && !selected.includes(user)
                        }
                        onCheckedChange={(checked) =>
                          setSelected((previous) =>
                            checked
                              ? [...previous, user]
                              : previous.filter(
                                  (member) => member.id !== user.id,
                                ),
                          )
                        }
                      />
                    )}
                    <span className="break-all">
                      {user.name} · {user.email}
                    </span>
                  </label>
                ))}
              </div>
            </>
          )}
        </div>
        <ModalFooter>
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            {result ? t("Close") : t("Cancel")}
          </Button>
          {!result && (
            <Button
              variant={review ? "danger" : "primary"}
              disabled={busy || !selected.length}
              data-testid={
                review ? "confirm-end-sessions" : "review-end-sessions"
              }
              onClick={() => (review ? void endSessions() : setReview(true))}
            >
              {review
                ? t("End sessions")
                : t("Review selection ({count})", { count: selected.length })}
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
