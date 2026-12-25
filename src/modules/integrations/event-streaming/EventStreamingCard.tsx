import FancyToggleSwitch from "@components/FancyToggleSwitch";
import FeatureCard, { FeatureCardStatus } from "@components/FeatureCard";
import { notify } from "@components/Notification";
import useFetchApi, { useApiCall } from "@utils/api";
import { FileText } from "lucide-react";
import Image, { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useIsLicensed } from "@/hooks/useIsLicensed";
import { useSelfhostCapabilities } from "@/hooks/useSelfhostCapabilities";
import { useLocale } from "@/i18n/locale";
import { EventStream, EventType } from "@/interfaces/EventStream";
import { sendsEventType } from "@/modules/integrations/event-streaming/eventTypes";
import {
  Platform,
  PLATFORMS,
} from "@/modules/integrations/event-streaming/platforms";

type Props = {
  // Count only the integrations that receive this event type.
  eventType: EventType;
};

export const EventStreamingCard = ({ eventType }: Props) => {
  const { t } = useLocale();
  const { permission } = usePermissions();
  // Event Streaming is a licensed feature; the endpoint is not served on
  // open-source deployments, so skip the call there entirely.
  const { isLicensed } = useIsLicensed();
  const { data: local, mutate } = useSelfhostCapabilities();
  const api = useApiCall<{ enabled: boolean }>("/selfhost/traffic-stream");
  const [saving, setSaving] = React.useState(false);

  const { data: eventStreamIntegrations } = useFetchApi<EventStream[]>(
    "/integrations/event-streaming",
    false,
    false,
    !!permission?.event_streaming?.read && isLicensed,
  );
  const active =
    eventStreamIntegrations?.filter(
      (integration) =>
        integration.enabled &&
        sendsEventType(integration.event_types, eventType),
    ) ?? [];
  const activeSettings = active[0];

  const activityLogo = activeSettings
    ? PLATFORMS[activeSettings.platform as Platform]?.logo
    : undefined;

  const enabled = activeSettings ? activeSettings.enabled : false;
  const router = useRouter();

  if (local?.traffic_events) {
    const toggle = (enabled: boolean) => {
      setSaving(true);
      notify({
        title: t("Event Streaming"),
        description: enabled
          ? t("Event delivery enabled.")
          : t("Event delivery paused."),
        loadingMessage: t("Saving streaming settings…"),
        promise: api
          .put({ enabled })
          .then(() => mutate())
          .finally(() => setSaving(false)),
      });
    };
    return (
      <div className="p-default pb-6 max-w-xl">
        <FancyToggleSwitch
          label={t("Event Streaming")}
          value={!!local.webhook_enabled}
          onChange={toggle}
          disabled={
            saving || !local.webhook_configured || !permission.settings.update
          }
          data-testid="selfhost-traffic-stream"
          helpText={t(
            local.webhook_configured
              ? "Forward audit and traffic records to the configured HTTPS webhook."
              : "Set an HTTPS webhook destination for this account on the management server.",
          )}
        />
      </div>
    );
  }

  return (
    <div className={"p-default pb-6"}>
      <FeatureCard
        onClick={() => router.push("/integrations?tab=event-streaming")}
        className={"max-w-[400px]"}
        icon={
          activeSettings?.enabled && activityLogo ? (
            <Image
              src={activityLogo as StaticImageData}
              alt={activeSettings.platform}
              className={"rounded-[4px]"}
            />
          ) : (
            <FileText size={16} />
          )
        }
        title={t("Event Streaming")}
        action={
          isLicensed ? (
            <FeatureCardStatus enabled={enabled} />
          ) : (
            <span className="text-xs font-medium text-nb-gray-500">
              {t("Unavailable")}
            </span>
          )
        }
        description={
          !isLicensed
            ? t("Requires a compatible management server.")
            : active.length > 1
            ? t("Streaming to {count} destinations.", {
                count: active.length,
              })
            : t("Stream your activity events to third-party services.")
        }
      />
    </div>
  );
};
