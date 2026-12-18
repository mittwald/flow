/* prettier-ignore */
/* This file is auto-generated with the remote-components-generator */
import React, { memo, type FC, useContext } from "react";
import {
  ContentColorScope,
  type ContentColorScopeProps,
} from "@/components/ContentColorScope/ContentColorScope";
import { viewComponentContext } from "@/lib/viewComponentContext/viewComponentContext";

const ContentColorScopeView: FC<ContentColorScopeProps> = memo((props) => {
  const View =
    useContext(viewComponentContext)["ContentColorScope"] ?? ContentColorScope;
  return <View {...props} />;
});
ContentColorScopeView.displayName = "ContentColorScopeView";

export default ContentColorScopeView;
