import { useLocalizedStringFormatter } from "@/components/TranslationProvider/useLocalizedStringFormatter";
import locales from "../locales/*.locale.json";
import { useEffect } from "react";
import type { ActionStateValue } from "@/components/Action/models/ActionState";
import { announce } from "@react-aria/live-announcer";

interface Options {
  isPendingText?: string;
  isSucceededText?: string;
  isFailedText?: string;
}

export const useAriaAnnounceActionState = (
  actionState: ActionStateValue,
  options: Options = {},
): void => {
  const formatter = useLocalizedStringFormatter(locales, "AriaAnnounce");

  const {
    isPendingText = formatter.format("action.isPending"),
    isSucceededText = formatter.format("action.isSucceeded"),
    isFailedText = formatter.format("action.isFailed"),
  } = options;

  useEffect(() => {
    if (actionState === "isPending") {
      announce(isPendingText, "polite");
    } else if (actionState === "isSucceeded") {
      announce(isSucceededText, "polite");
    } else if (actionState === "isFailed") {
      announce(isFailedText, "polite");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- announce on state changes only, not when the texts change
  }, [actionState]);
};

let pendingSuspenseCount = 0;
let suspenseAnnounceTimeout: ReturnType<typeof setTimeout> | undefined;

export const useAriaAnnounceSuspense = () => {
  const formatter = useLocalizedStringFormatter(locales, "AriaAnnounce");

  useEffect(() => {
    pendingSuspenseCount++;

    if (pendingSuspenseCount === 1) {
      suspenseAnnounceTimeout = setTimeout(() => {
        announce(formatter.format("suspense.isPending"), "polite");
      }, 750);
    }

    return () => {
      pendingSuspenseCount--;
      if (pendingSuspenseCount === 0) {
        clearTimeout(suspenseAnnounceTimeout);
        suspenseAnnounceTimeout = undefined;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- announce once per loading phase
  }, []);
};
