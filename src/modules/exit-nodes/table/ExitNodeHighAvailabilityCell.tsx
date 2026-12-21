import Badge from "@components/Badge";
import Button from "@components/Button";
import FullTooltip from "@components/FullTooltip";
import { cn } from "@utils/helpers";
import { HelpCircle, PlusCircle } from "lucide-react";
import * as React from "react";
import { useLocale } from "@/i18n/locale";
import { ExitNode } from "@/interfaces/ExitNode";
import { getHighAvailability } from "@/modules/exit-nodes/exitNodeHelpers";
import { useExitNodes } from "@/modules/exit-nodes/ExitNodesProvider";
import { useExitNodePermissions } from "@/modules/exit-nodes/useExitNodePermissions";

type Props = {
  exitNode: ExitNode;
};

/**
 * Enabled peers and whether they make the exit node highly available. A
 * click on the badge bubbles up to the row and expands its peers.
 */
export default function ExitNodeHighAvailabilityCell({
  exitNode,
}: Readonly<Props>) {
  const { t, rich } = useLocale();
  const permission = useExitNodePermissions();
  const { openExitNodeModal } = useExitNodes();
  const { activePeerCount, hasActivePeers, isHighlyAvailable } =
    getHighAvailability(exitNode);

  return (
    <div className={"flex gap-3 items-center"}>
      <FullTooltip
        interactive={false}
        content={
          <div className={"max-w-xs text-xs"}>
            {isHighlyAvailable ? (
              <>
                {rich("High availability is {state} for this exit node.", {
                  state: (
                    <span className={"text-green-500 font-medium"}>
                      {t("active")}
                    </span>
                  ),
                })}
                <div className={"inline-flex mt-2"}>
                  {t(
                    "You can add more peers to increase the availability of this exit node.",
                  )}
                </div>
              </>
            ) : (
              <>
                {rich(
                  "High availability is currently {state} for this exit node.",
                  {
                    state: (
                      <span className={"text-yellow-400 font-medium"}>
                        {t("inactive")}
                      </span>
                    ),
                  },
                )}
                <div className={"inline-flex mt-2"}>
                  {t(
                    "Go ahead and add more peers to enable high availability for this exit node.",
                  )}
                </div>
              </>
            )}
          </div>
        }
      >
        {hasActivePeers && (
          <Badge
            variant={isHighlyAvailable ? "green" : "gray"}
            className={cn(
              "inline-flex gap-2  min-w-[110px] font-medium items-center justify-center min-h-[34px] cursor-pointer",
            )}
            useHover={true}
            data-testid={"exit-node-high-availability"}
          >
            <>
              <div
                className={cn(
                  "h-2 w-2 rounded-full",
                  isHighlyAvailable ? "bg-green-500" : "bg-yellow-400",
                )}
              ></div>
              {activePeerCount} {t("Peer(s)")}
            </>
            <HelpCircle size={12} />
          </Badge>
        )}
      </FullTooltip>
      <Button
        size={"xs"}
        variant={"secondary"}
        className={"!px-3"}
        onClick={(e) => {
          e.stopPropagation();
          openExitNodeModal(exitNode, { tab: "peers", addPeer: true });
        }}
        disabled={!permission?.update}
        aria-label={t("Add peer")}
      >
        <PlusCircle size={12} />
        {t("Add")}
      </Button>
    </div>
  );
}
