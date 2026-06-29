import { useEffect, useState } from "react";
import { getSignedFileUrl } from "../services/policyApi.js";

const SignedImage = ({ source, alt, className = "", placeholder = "Image unavailable" }) => {
  const [signedUrl, setSignedUrl] = useState("");
  const [status, setStatus] = useState(source ? "loading" : "idle");

  useEffect(() => {
    let isMounted = true;

    const loadSignedUrl = async () => {
      if (!source) {
        setSignedUrl("");
        setStatus("idle");
        return;
      }

      setStatus("loading");

      try {
        const url = await getSignedFileUrl(source);
        if (isMounted) {
          setSignedUrl(url);
          setStatus("ready");
        }
      } catch {
        if (isMounted) {
          setSignedUrl("");
          setStatus("error");
        }
      }
    };

    loadSignedUrl();

    return () => {
      isMounted = false;
    };
  }, [source]);

  if (!source) {
    return null;
  }

  if (status === "loading") {
    return <div className={`${className} bg-black/10`} aria-busy="true" />;
  }

  if (status === "error") {
    return (
      <div
        className={`${className} flex items-center justify-center bg-black/20 px-3 text-center text-xs text-white/70`}
      >
        {placeholder}
      </div>
    );
  }

  return <img src={signedUrl} alt={alt} className={className} />;
};

export default SignedImage;
