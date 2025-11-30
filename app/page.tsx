'use client';

import { useState, useRef, ChangeEvent } from 'react';

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [svgResult, setSvgResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [threshold, setThreshold] = useState(128);
  const [turdSize, setTurdSize] = useState(25);
  const [smoothing, setSmoothing] = useState(12);
  const [colorMode, setColorMode] = useState<'mono' | 'palette'>('mono');
  const [color, setColor] = useState('#000000');
  const [numColors, setNumColors] = useState(8);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setSvgResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        setSvgResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const vectorizeImage = async () => {
    if (!selectedImage) return;

    setLoading(true);
    try {
      const blob = await fetch(selectedImage).then(r => r.blob());
      const formData = new FormData();
      formData.append('image', blob);
      formData.append('threshold', threshold.toString());
      formData.append('turdSize', turdSize.toString());
      formData.append('smoothing', smoothing.toString());
      formData.append('colorMode', colorMode);
      formData.append('color', color);
      formData.append('numColors', numColors.toString());

      const response = await fetch('/api/vectorize', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Vectorization failed');

      const data = await response.json();
      setSvgResult(data.svg);
    } catch (error) {
      console.error('Error:', error);
      alert('Error vectorizing image');
    } finally {
      setLoading(false);
    }
  };

  const downloadSVG = () => {
    if (!svgResult) return;
    const blob = new Blob([svgResult], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vectorized.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
          SVG Vectorizer
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          Convierte imágenes bitmap a SVG vectorial usando potrace.js
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload and Controls */}
          <div className="space-y-6">
            {/* Upload Area */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-12 text-center cursor-pointer hover:border-indigo-500 transition-colors bg-white dark:bg-gray-800"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                Click para seleccionar o arrastra una imagen
              </p>
            </div>

            {/* Original Image Preview */}
            {selectedImage && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">
                  Imagen Original
                </h3>
                <img
                  src={selectedImage}
                  alt="Original"
                  className="w-full rounded border border-gray-200 dark:border-gray-700"
                />
              </div>
            )}

            {/* Controls */}
            {selectedImage && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-gray-800 dark:text-white">
                  Configuración
                </h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Threshold: {threshold}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={threshold}
                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Controla el nivel de detalle (0-255)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Turd Size: {turdSize}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={turdSize}
                    onChange={(e) => setTurdSize(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Elimina áreas pequeñas (ruido)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Suavizado: {smoothing}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    step="0.5"
                    value={smoothing}
                    onChange={(e) => setSmoothing(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Reduce escalones pixelados (0-15, mayor = curvas más suaves)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Modo de Color
                  </label>
                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={() => setColorMode('mono')}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                        colorMode === 'mono'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Monocromo
                    </button>
                    <button
                      onClick={() => setColorMode('palette')}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                        colorMode === 'palette'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Paleta
                    </button>
                  </div>

                  {colorMode === 'mono' ? (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Color único
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => setColor(e.target.value)}
                          className="h-10 w-20"
                        />
                        <input
                          type="text"
                          value={color}
                          onChange={(e) => setColor(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                        Número de colores: {numColors}
                      </label>
                      <input
                        type="range"
                        min="2"
                        max="32"
                        value={numColors}
                        onChange={(e) => setNumColors(parseInt(e.target.value))}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Mínimo (2)</span>
                        <span>Varios (8-16)</span>
                        <span>Todos (32)</span>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={vectorizeImage}
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  {loading ? 'Procesando...' : 'Vectorizar Imagen'}
                </button>
              </div>
            )}
          </div>

          {/* SVG Result */}
          <div className="space-y-6">
            {svgResult && (
              <>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-800 dark:text-white">
                      Resultado SVG
                    </h3>
                    <button
                      onClick={downloadSVG}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                    >
                      Descargar SVG
                    </button>
                  </div>
                  <div
                    className="w-full rounded border border-gray-200 dark:border-gray-700 bg-white p-4"
                    dangerouslySetInnerHTML={{ __html: svgResult }}
                  />
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                  <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">
                    Código SVG
                  </h3>
                  <pre className="text-xs bg-gray-50 dark:bg-gray-900 p-4 rounded overflow-auto max-h-96 text-gray-800 dark:text-gray-200">
                    {svgResult}
                  </pre>
                </div>
              </>
            )}

            {!svgResult && !selectedImage && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-12 text-center">
                <svg
                  className="mx-auto h-16 w-16 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="mt-4 text-gray-500 dark:text-gray-400">
                  El SVG vectorizado aparecerá aquí
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
