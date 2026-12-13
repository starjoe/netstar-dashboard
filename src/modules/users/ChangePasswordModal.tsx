"use client";

import Button from "@components/Button";
import HelpText from "@components/HelpText";
import { Input } from "@components/Input";
import { Label } from "@components/Label";
import {
  Modal,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalTrigger,
} from "@components/modal/Modal";
import ModalHeader from "@components/modal/ModalHeader";
import { notify } from "@components/Notification";
import Separator from "@components/Separator";
import { useApiCall } from "@utils/api";
import { KeyRound, LockIcon } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { useSelfhostCapabilities } from "@/hooks/useSelfhostCapabilities";
import { useLocale } from "@/i18n/locale";
import { meetsLocalPolicy, passwordMinimum } from "./localPassword";

type Props = {
  children: React.ReactNode;
  userId?: string;
};

export default function ChangePasswordModal({
  children,
  userId,
}: Readonly<Props>) {
  const [modal, setModal] = useState(false);

  return (
    <Modal open={modal} onOpenChange={setModal} key={modal ? 1 : 0}>
      <ModalTrigger asChild>{children}</ModalTrigger>
      <ChangePasswordModalContent
        userId={userId}
        onSuccess={() => setModal(false)}
      />
    </Modal>
  );
}

type ModalProps = {
  userId?: string;
  onSuccess?: () => void;
};

export function ChangePasswordModalContent({
  userId,
  onSuccess,
}: Readonly<ModalProps>) {
  const { t } = useLocale();
  const { data, error } = useSelfhostCapabilities(
    !!userId,
    `password:${userId}`,
  );
  const minimum = error
    ? undefined
    : passwordMinimum(data?.local_password_min_length);
  const policy = minimum
    ? t(
        "Use at least {count} characters with an uppercase letter, a number and a symbol. Maximum 72 bytes.",
        { count: minimum },
      )
    : undefined;

  const passwordRequest = useApiCall<void>(`/users/${userId}/password`, true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const submitting = useRef(false);

  const currentPasswordError = useMemo(() => {
    if (currentPassword.length === 0) return undefined;
    return undefined;
  }, [currentPassword]);

  const newPasswordError = useMemo(() => {
    if (newPassword.length === 0) return undefined;
    if (minimum && !meetsLocalPolicy(newPassword, minimum)) return policy;
    if (newPassword.length < 8) return "Password must be at least 8 characters";
    return undefined;
  }, [newPassword, minimum, policy]);

  const confirmPasswordError = useMemo(() => {
    if (confirmPassword.length === 0) return undefined;
    if (newPassword !== confirmPassword) return "Passwords do not match";
    return undefined;
  }, [newPassword, confirmPassword]);

  const isDisabled = useMemo(() => {
    if (currentPassword.length === 0) return true;
    if (newPassword.length < 8 || newPasswordError) return true;
    if (confirmPassword.length === 0) return true;
    if (newPassword !== confirmPassword) return true;
    return false;
  }, [currentPassword, newPassword, confirmPassword, newPasswordError]);

  const changePassword = () => {
    if (!userId || isDisabled || submitting.current) return;

    submitting.current = true;
    setIsLoading(true);
    notify({
      title: t("Change Password"),
      description: t("Your password has been successfully changed."),
      promise: passwordRequest
        .put({
          old_password: currentPassword,
          new_password: newPassword,
        })
        .then(() => {
          onSuccess && onSuccess();
        })
        .finally(() => {
          submitting.current = false;
          setIsLoading(false);
        }),
      loadingMessage: t("Changing password..."),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isDisabled && !isLoading) {
      e.preventDefault();
      changePassword();
    }
  };

  return (
    <ModalContent maxWidthClass={"max-w-lg"}>
      <ModalHeader
        icon={<KeyRound size={18} />}
        title={t("Change Password")}
        description={t("Update your account password.")}
        color={"netbird"}
      />

      <Separator />

      <form
        className={"px-8 py-6 flex flex-col gap-6"}
        onSubmit={(event) => {
          event.preventDefault();
          void changePassword();
        }}
      >
        <div>
          <Label>{t("Current Password")}</Label>
          <HelpText>
            {t("Enter your current password to verify your identity.")}
          </HelpText>
          <Input
            type="password"
            placeholder={t("Enter current password")}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            showPasswordToggle
            error={currentPasswordError}
            customPrefix={<LockIcon size={16} className={"text-nb-gray-300"} />}
            name={"current-password"}
            autoComplete={"current-password"}
          />
        </div>

        <div>
          <Label>{t("New Password")}</Label>
          <HelpText>
            {policy ||
              t("Enter your new password. Must be at least 8 characters.")}
          </HelpText>
          <Input
            type="password"
            placeholder={t("Enter new password")}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            showPasswordToggle
            error={newPasswordError}
            customPrefix={<LockIcon size={16} className={"text-nb-gray-300"} />}
            name={"new-password"}
            autoComplete={"new-password"}
          />
        </div>

        <div>
          <Label>{t("Confirm New Password")}</Label>
          <HelpText>{t("Re-enter your new password to confirm.")}</HelpText>
          <Input
            type="password"
            placeholder={t("Confirm new password")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            showPasswordToggle
            error={confirmPasswordError}
            customPrefix={<LockIcon size={16} className={"text-nb-gray-300"} />}
            name={"confirm-password"}
            autoComplete={"confirm-password"}
          />
        </div>
      </form>

      <ModalFooter className={"items-center"}>
        <div className={"flex gap-3 w-full justify-end"}>
          <ModalClose asChild={true}>
            <Button variant={"secondary"}>{t("Cancel")}</Button>
          </ModalClose>

          <Button
            variant={"primary"}
            disabled={isDisabled || isLoading}
            onClick={changePassword}
          >
            {t("Change Password")}
          </Button>
        </div>
      </ModalFooter>
    </ModalContent>
  );
}
