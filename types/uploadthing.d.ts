declare module "@uploadthing/react" {
  import * as React from "react";

  interface UploadButtonProps {
    endpoint: string;
    onClientUploadComplete?: (res?: { url: string }[]) => void;
    onUploadError?: (error: Error) => void;
    onUploadBegin?: () => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    appearance?: Record<string, any>;
  }

  export const UploadButton: React.FC<UploadButtonProps>;
}
