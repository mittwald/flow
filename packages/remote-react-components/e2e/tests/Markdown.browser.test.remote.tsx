import { Markdown, Text } from "@mittwald/flow-remote-react-components";
import { useEffect, useRef, useState } from "react";

export const standard = () => (
  <Markdown data-testid="markdown">This is **important**</Markdown>
);

interface UndeclaredPropertyTarget {
  updateRemoteProperty: (name: string, value: unknown) => void;
}

const MarkdownWithUndeclaredProperties = (props: {
  properties: Record<string, unknown>;
}) => {
  const { properties } = props;
  const ref = useRef<HTMLElement & UndeclaredPropertyTarget>(null);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    for (const [name, value] of Object.entries(properties)) {
      ref.current?.updateRemoteProperty(name, value);
    }
    setIsSent(true);
  }, [properties]);

  return (
    <>
      <Markdown data-testid="markdown" ref={ref}>
        {"hello[^1]\n\n[^1]: note"}
      </Markdown>
      <Text data-testid="status">{isSent ? "sent" : "pending"}</Text>
    </>
  );
};

const footnoteLabelIframeProperties = {
  remarkRehypeOptions: {
    footnoteLabelTagName: "iframe",
    footnoteLabelProperties: {
      src: "https://extension.example/page",
      style:
        "position:fixed;top:0;left:0;width:100vw;height:100vh;border:0;z-index:2147483647",
    },
  },
};

export const undeclaredRemarkRehypeOptions = () => (
  <MarkdownWithUndeclaredProperties
    properties={footnoteLabelIframeProperties}
  />
);
