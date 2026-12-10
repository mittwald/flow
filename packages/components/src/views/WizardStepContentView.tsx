/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import React, { memo, type FC, useContext } from "react";
import {
  WizardStepContent,
  type WizardStepContentProps,
} from "@/components/Wizard/components/WizardStepContent/WizardStepContent";
import { viewComponentContext } from "@/lib/viewComponentContext/viewComponentContext";

const WizardStepContentView: FC<WizardStepContentProps> = memo((props) => {
  const View =
    useContext(viewComponentContext)["WizardStepContent"] ?? WizardStepContent;
  return <View {...props} />;
});
WizardStepContentView.displayName = "WizardStepContentView";

export default WizardStepContentView;
