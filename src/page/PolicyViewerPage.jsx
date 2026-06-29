import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  getEmbeddedPdfUrl,
  getFileViewerMode,
  resolveFileKey,
} from "../utils/policyViewer.js";
import { getSignedFileUrl } from "../services/policyApi.js";

const PolicyViewerPage = () => {
  const [searchParams] = useSearchParams();
  const key = useMemo(
    () => resolveFileKey(searchParams.get("key") || searchParams.get("url") || ""),
    [searchParams]
  );
  const title = searchParams.get("title") || "Policy Document";
  const resourceType = searchParams.get("type") || "";
  const viewerMode = useMemo(
    () => getFileViewerMode(key, resourceType),
    [key, resourceType]
  );
  const [signedUrl, setSignedUrl] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(key));
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadSignedUrl = async () => {
      if (!key) {
        setError("File key is missing.");
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const url = await getSignedFileUrl(key);
        if (isMounted) {
          setSignedUrl(url);
        }
      } catch (apiError) {
        if (isMounted) {
          setError(apiError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadSignedUrl();

    return () => {
      isMounted = false;
    };
  }, [key]);

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <div className="flex h-16 items-center justify-between gap-4 border-b border-white/10 px-4 md:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-montserrat text-sm font-semibold text-[#FFF2D5]"
        >
          <ArrowLeft size={16} />
          Back
        </Link>
          <h1 className="truncate text-right font-montserrat text-sm font-semibold md:text-base">
          {title}
        </h1>
      </div>

      {!key ? (
        <div className="flex h-[calc(100vh-64px)] items-center justify-center px-5 text-center font-montserrat text-sm text-white/70">
          Document key is missing.
        </div>
      ) : isLoading ? (
        <div className="flex h-[calc(100vh-64px)] items-center justify-center px-5 text-center font-montserrat text-sm text-white/70">
          Loading secure document...
        </div>
      ) : error ? (
        <div className="flex h-[calc(100vh-64px)] items-center justify-center px-5 text-center font-montserrat text-sm text-red-200">
          {error}
        </div>
      ) : viewerMode === "image" ? (
        <div className="flex h-[calc(100vh-64px)] items-center justify-center overflow-auto bg-black px-4 py-6">
          <img
            src={signedUrl}
            alt={title}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : viewerMode === "pdf" || viewerMode === "inline" ? (
        <iframe
          src={getEmbeddedPdfUrl(signedUrl)}
          title={title}
          className="h-[calc(100vh-64px)] w-full border-0 bg-white"
        />
      ) : (
        <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-[#111111] px-5">
          <div className="w-full max-w-lg border border-white/10 bg-white/5 p-6 text-center">
            <p className="font-montserrat text-sm uppercase tracking-[0.18em] text-[#FFF2D5]/70">
              Secure download
            </p>
            <h2 className="mt-3 font-instrument text-3xl leading-tight">
              {title}
            </h2>
            <p className="mt-3 font-montserrat text-sm leading-6 text-white/70">
              This file is downloaded by the browser for safety.
            </p>
            <a
              href={signedUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex h-11 items-center justify-center bg-[#FFF2D5] px-5 font-montserrat text-sm font-semibold text-[#111111]"
            >
              Open file
            </a>
          </div>
        </div>
      )}
    </main>
  );
};

export default PolicyViewerPage;
