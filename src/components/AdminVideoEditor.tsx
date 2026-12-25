"use client";

import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { slugify } from "@/lib/utils";
import { findVideoProblem, takeCover } from "@/lib/video-file";
import type { Video } from "@/types";

const inputClass =
  "w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md";

const today = () => new Date().toLocaleDateString("en-CA"); // Like 2026-12-25

const uploadFile = async (name: string, file: Blob, onPercent?: (percent: number) => void) => {
  const { url } = await upload(name, file, {
    access: "public",
    contentType: file.type,
    handleUploadUrl: "/api/admin/videos",
    onUploadProgress: ({ percentage }) => onPercent?.(Math.round(percentage)),
  });
  return url;
};

interface AdminVideoEditorProps {
  /** Leave it out to add a new one */
  video?: Video;
  /** Slugs in use, so a repeated title is caught before the upload */
  taken: string[];
  onSave: (video: Video) => void;
  onDelete: (video: Video) => void;
  onCancel: () => void;
}

export default function AdminVideoEditor({ video, taken, onSave, onDelete, onCancel }: AdminVideoEditorProps) {
  const previewRef = useRef<HTMLVideoElement>(null);
  const [title, setTitle] = useState(video?.title ?? "");
  const [date, setDate] = useState(video?.date ?? today());
  const [content, setContent] = useState(video?.content.trim() ?? "");
  const [file, setFile] = useState<{ data: File; url: string } | null>(null);
  const [isReady, setIsReady] = useState(Boolean(video));
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  // Kept, so trying again after a failed save does not upload the file twice
  const uploadedSrc = useRef("");

  const isBusy = progress !== "";

  useEffect(() => () => {
    if (file) URL.revokeObjectURL(file.url);
  }, [file]);

  const chooseFile = async (data: File | undefined) => {
    setFile(null);
    setIsReady(false);
    setError("");
    uploadedSrc.current = "";
    if (!data) return;

    const problem = await findVideoProblem(data);
    if (problem) setError(problem);
    else setFile({ data, url: URL.createObjectURL(data) });
  };

  // The files go up first, so the page never points at something that isn't there
  const uploadNew = async (slug: string) => {
    const preview = previewRef.current;
    if (!file || !preview) throw new Error("Choose a video first.");

    preview.pause();
    const cover = await takeCover(preview);
    const facts = {
      width: preview.videoWidth,
      height: preview.videoHeight,
      duration: Math.round(preview.duration * 10) / 10,
    };

    try {
      uploadedSrc.current ||= await uploadFile(`videos/${slug}.mp4`, file.data, (percent) =>
        setProgress(`Uploading... ${percent}%`)
      );
      const poster = await uploadFile(`videos/${slug}.jpg`, cover);
      return { ...facts, src: uploadedSrc.current, poster };
    } catch {
      throw new Error("The upload didn't finish. Your login may have expired, or video storage isn't set up.");
    }
  };

  const handleSave = async () => {
    const slug = video?.slug ?? slugify(title);
    if (!slug) return setError("Give it a title first.");
    if (!video && taken.includes(slug)) return setError("A video with this title already exists.");

    setError("");
    setProgress("Saving...");
    try {
      const facts = video ?? (await uploadNew(slug));
      const { src, poster, width, height, duration } = facts;
      setProgress("Saving...");

      const response = await fetch("/api/admin/save-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          type: "video",
          slug,
          frontmatter: { title: title.trim(), date, src, poster, width, height, duration },
          content,
          isNew: !video,
        }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      onSave({ slug, title: title.trim(), date, src, poster, width, height, duration, content });
    } catch (problem) {
      setError((problem instanceof Error && problem.message) || "Couldn't save the video. Try again.");
      setProgress("");
    }
  };

  const handleDelete = async () => {
    if (!video) return;
    if (!confirm(`Delete "${video.title}"? On the live site this deletes the video file too, and you can't undo it.`)) return;

    setError("");
    setProgress("Deleting...");
    try {
      const response = await fetch("/api/admin/videos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ slug: video.slug }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.error);

      onDelete(video);
    } catch (problem) {
      setError((problem instanceof Error && problem.message) || "Couldn't delete the video. Try again.");
      setProgress("");
    }
  };

  return (
    <div className="min-h-screen bg-gray-200 p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{video ? `Edit Video: ${video.title}` : "Add Video"}</h2>
          <button onClick={onCancel} disabled={isBusy} className="text-gray-600 hover:text-gray-800">
            ← Back
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <div className="mb-6 p-4 bg-gray-50 rounded-md space-y-4">
          {!video && (
            <div>
              <label className="block text-sm font-medium mb-1" htmlFor="video-file">
                Video file
              </label>
              <input
                id="video-file"
                type="file"
                accept="video/mp4,video/quicktime"
                disabled={isBusy}
                onChange={(e) => chooseFile(e.target.files?.[0])}
                className={inputClass}
              />
              <p className="text-sm text-gray-600 mt-1">
                An MP4 (H.264) up to 100 MB. Under 15 MB loads faster and uses less of the free plan.
              </p>
            </div>
          )}

          {file && (
            <div>
              <video
                ref={previewRef}
                src={file.url}
                controls
                playsInline
                preload="auto"
                onLoadedData={() => setIsReady(true)}
                className="max-h-96 max-w-full bg-black"
              />
              <p className="text-sm text-gray-600 mt-1">
                Pause on the frame you want as the cover. People see it before they press play.
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="video-title">
              Title
            </label>
            <input
              id="video-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="video-date">
              Date
            </label>
            <input
              id="video-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
            <p className="text-sm text-gray-600 mt-1">The newest video comes first.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="video-words">
              Description
            </label>
            <textarea
              id="video-words"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className={`${inputClass} h-28`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSave}
            disabled={isBusy || !isReady || !date}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {progress || (video ? "Save Changes" : "Add Video")}
          </button>
          {isBusy && !video && <span className="text-sm">Keep this tab open until it finishes.</span>}
          {video && (
            <button
              onClick={handleDelete}
              disabled={isBusy}
              className="ml-auto bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:opacity-50"
            >
              Delete Video
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
