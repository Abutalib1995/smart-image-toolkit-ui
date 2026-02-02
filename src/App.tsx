import React, { useMemo, useState } from "react";

type Tool = "compress" | "resize" | "convert" | "watermark" | "exif";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "https://smart-image-toolkit.onrender.com";

export default function App() {
  const [tool, setTool] = useState<Tool>("compress");
  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [outputUrl, setOutputUrl] = useState("");
  const [exif, setExif] = useState<any>(null);

  // tool params
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState(1200);
  const [format, setFormat] = useState("webp");
  const [wmText, setWmText] = useState("YourBrand");
  const [wmOpacity, setWmOpacity] = useState(0.35);

  const previewUrl = useMemo(() => {
    if (!file) return "";
    return URL.createObjectURL(file);
  }, [file]);

  const runTool = async () => {
    try {
      setError("");
      setOutputUrl("");
      setExif(null);

      if (!file) {
        setError("Please select an image first.");
        return;
      }

      setLoading(true);

      const form = new FormData();
      form.append("file", file);

      let url = "";

      if (tool === "compress") {
        url = `${API_BASE}/api/v1/compress?quality=${quality}`;
      } else if (tool === "resize") {
        url = `${API_BASE}/api/v1/resize?max_width=${maxWidth}`;
      } else if (tool === "convert") {
        url = `${API_BASE}/api/v1/convert?format=${format}&quality=${quality}`;
      } else if (tool === "watermark") {
        url = `${API_BASE}/api/v1/watermark?text=${encodeURIComponent(
          wmText
        )}&opacity=${wmOpacity}`;
      } else if (tool === "exif") {
        url = `${API_BASE}/api/v1/exif`;
      }

      const res = await fetch(url, { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data?.detail || "Request failed");
      }

      if (tool === "exif") {
        setExif(data.exif || {});
      } else {
        setOutputUrl(data.output_url);
      }
    } catch (e: any) {
      setError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex">
      <aside className="w-64 bg-gray-950 border-r border-gray-800 p-4 hidden md:block">
        <h1 className="text-xl font-bold text-indigo-400 mb-6">
          Smart Image Toolkit
        </h1>

        <div className="space-y-2">
          {([
            ["compress", "Compress"],
            ["resize", "Resize"],
            ["convert", "Convert"],
            ["watermark", "Watermark"],
            ["exif", "EXIF"],
          ] as const).map(([id, name]) => (
            <button
              key={id}
              onClick={() => setTool(id)}
              className={`w-full text-left px-4 py-2 rounded-lg transition ${
                tool === id
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-900 hover:bg-gray-800 text-gray-300"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex-1 p-6">
        <h2 className="text-2xl font-bold mb-2 text-indigo-300 capitalize">
          {tool} Tool
        </h2>
        <p className="text-gray-400 mb-6">
          Upload an image → run tool → download output
        </p>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
          <input
            type="file"
            accept="image/*"
            className="block w-full text-sm text-gray-300
              file:mr-4 file:py-2 file:px-4
              file:rounded-lg file:border-0
              file:text-sm file:font-semibold
              file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {(tool === "compress" || tool === "convert") && (
              <div>
                <label className="text-sm text-gray-300">Quality</label>
                <input
                  type="number"
                  value={quality}
                  min={10}
                  max={95}
                  className="w-full mt-1 p-2 rounded bg-gray-900 border border-gray-700"
                  onChange={(e) => setQuality(Number(e.target.value))}
                />
              </div>
            )}

            {tool === "resize" && (
              <div>
                <label className="text-sm text-gray-300">Max Width</label>
                <input
                  type="number"
                  value={maxWidth}
                  min={200}
                  max={4000}
                  className="w-full mt-1 p-2 rounded bg-gray-900 border border-gray-700"
                  onChange={(e) => setMaxWidth(Number(e.target.value))}
                />
              </div>
            )}

            {tool === "convert" && (
              <div>
                <label className="text-sm text-gray-300">Format</label>
                <select
                  className="w-full mt-1 p-2 rounded bg-gray-900 border border-gray-700"
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                >
                  <option value="webp">WEBP</option>
                  <option value="png">PNG</option>
                  <option value="jpg">JPG</option>
                </select>
              </div>
            )}

            {tool === "watermark" && (
              <>
                <div>
                  <label className="text-sm text-gray-300">Text</label>
                  <input
                    type="text"
                    value={wmText}
                    className="w-full mt-1 p-2 rounded bg-gray-900 border border-gray-700"
                    onChange={(e) => setWmText(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300">Opacity</label>
                  <input
                    type="number"
                    value={wmOpacity}
                    step={0.05}
                    min={0.05}
                    max={0.95}
                    className="w-full mt-1 p-2 rounded bg-gray-900 border border-gray-700"
                    onChange={(e) => setWmOpacity(Number(e.target.value))}
                  />
                </div>
              </>
            )}
          </div>

          <button
            onClick={runTool}
            disabled={loading}
            className={`mt-5 px-5 py-2 rounded-lg font-semibold ${
              loading
                ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 text-white"
            }`}
          >
            {loading ? "Processing..." : "Run Tool"}
          </button>

          {error && (
            <div className="mt-4 text-red-400 bg-red-900/20 border border-red-800 rounded-lg p-3">
              {error}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4">
            <div className="text-sm text-gray-400 mb-2">Input</div>
            {previewUrl ? (
              <img
                src={previewUrl}
                className="rounded-lg max-h-[360px] w-full object-contain"
                alt="input"
              />
            ) : (
              <div className="text-gray-500 text-sm">No file selected</div>
            )}
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-xl p-4">
            <div className="text-sm text-gray-400 mb-2">
              {tool === "exif" ? "EXIF Data" : "Output"}
            </div>

            {tool === "exif" ? (
              exif ? (
                <pre className="text-xs bg-gray-900 border border-gray-700 p-3 rounded-lg overflow-auto max-h-[360px]">
                  {JSON.stringify(exif, null, 2)}
                </pre>
              ) : (
                <div className="text-gray-500 text-sm">
                  EXIF data will appear here.
                </div>
              )
            ) : outputUrl ? (
              <>
                <img
                  src={outputUrl}
                  className="rounded-lg max-h-[360px] w-full object-contain"
                  alt="output"
                />
                <a
                  href={outputUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-3 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 font-semibold"
                >
                  Download
                </a>
              </>
            ) : (
              <div className="text-gray-500 text-sm">Output will appear here.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
