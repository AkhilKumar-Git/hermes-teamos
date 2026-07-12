import type React from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "elevenlabs-convai": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        "agent-id"?: string;
        "dynamic-variables"?: string;
        "override-prompt"?: string;
        "override-first-message"?: string;
        variant?: string;
      };
    }
  }
}

declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      "elevenlabs-convai": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        "agent-id"?: string;
        "dynamic-variables"?: string;
        "override-prompt"?: string;
        "override-first-message"?: string;
        variant?: string;
      };
    }
  }
}
