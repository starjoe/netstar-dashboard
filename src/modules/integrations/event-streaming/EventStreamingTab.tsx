import InlineLink from "@components/InlineLink";
import Paragraph from "@components/Paragraph";
import * as Tabs from "@radix-ui/react-tabs";
import useFetchApi from "@utils/api";
import { ExternalLinkIcon } from "lucide-react";
import React from "react";
import { usePermissions } from "@/contexts/PermissionsProvider";
import { useIsLicensed } from "@/hooks/useIsLicensed";
import { useSelfhostCapabilities } from "@/hooks/useSelfhostCapabilities";
import { useLocale } from "@/i18n/locale";
import { EventStream } from "@/interfaces/EventStream";
import { LockedFeatureInfoCard } from "@/modules/billing/locked-feature/LockedFeatureInfoCard";
import { EventStreamingCard } from "@/modules/integrations/event-streaming/EventStreamingCard";
import EventStreamingProviders from "@/modules/integrations/event-streaming/EventStreamingProviders";

export default function EventStreamingTab() {
  const { t } = useLocale();
  const { data: selfhost } = useSelfhostCapabilities();
  const { permission } = usePermissions();
  // Event Streaming is a licensed feature; skip the call on open-source.
  const { isLicensed } = useIsLicensed();
  const { data } = useFetchApi<EventStream[]>(
    "/integrations/event-streaming",
    false,
    false,
    permission.event_streaming.read && isLicensed,
  );

  const heading = (
    <>
      <h1>{t("Event Streaming")}</h1>
      <Paragraph>
        {t("Stream NetStar audit and traffic events to third-party services.")}{" "}
        <InlineLink
          href={"https://docs.netbird.io/how-to/activity-event-streaming"}
          target={"_blank"}
        >
          {t("Learn more")}
          <ExternalLinkIcon size={12} />
        </InlineLink>
      </Paragraph>
    </>
  );

  return (
    <Tabs.Content value={"event-streaming"}>
      {selfhost?.traffic_events ? (
        <>
          <div className={"p-default py-6"}>{heading}</div>
          <EventStreamingCard eventType={"activity"} />
        </>
      ) : (
        <div className={"p-default py-6"}>
          <EventStreamingProviders
            data={data}
            intro={
              <div>
                {heading}
                <LockedFeatureInfoCard
                  featureText={t("Event Streaming")}
                  feature={"EVENT_STREAMING"}
                />
              </div>
            }
          />
        </div>
      )}
    </Tabs.Content>
  );
}
