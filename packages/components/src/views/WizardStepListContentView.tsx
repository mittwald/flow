/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import React, { memo, type FC, useContext } from "react";
import {
  WizardStepListContent,
  type WizardStepListContentProps,
} from "@/components/Wizard/components/WizardStepListContent/WizardStepListContent";
import { viewComponentContext } from "@/lib/viewComponentContext/viewComponentContext";

const WizardStepListContentView: FC<WizardStepListContentProps> = memo(
  (props) => {
    const View =
      useContext(viewComponentContext)["WizardStepListContent"] ??
      WizardStepListContent;
    return <View {...props} />;
  },
);
WizardStepListContentView.displayName = "WizardStepListContentView";

export default WizardStepListContentView;
