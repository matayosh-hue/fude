import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Spinner } from './components/Spinner';
import { evaluateCalligraphy } from './services/geminiService';
import type { EvaluationResult } from './types';
import { Header } from './components/Header';
import { sampleData } from './constants';
import { CameraCapture } from './components/CameraCapture';

const CameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
        <circle cx="12" cy="13" r="3"/>
    </svg>
);

const App: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [results, setResults] = useState<EvaluationResult[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setIsCameraOpen(false);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64Image = (reader.result as string).split(',')[1];
        if (!base64Image) {
          throw new Error('画像の読み込みに失敗しました。');
        }
        setImage(reader.result as string);
        const evaluationResults = await evaluateCalligraphy(base64Image);
        setResults(evaluationResults);
      } catch (err) {
        if (err instanceof Error) {
            setError(`評価中にエラーが発生しました: ${err.message}`);
        } else {
            setError('評価中に不明なエラーが発生しました。');
        }
        // In case of an error, clear the image to allow re-upload
        setImage(null);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
        setError('画像の読み込み中にエラーが発生しました。');
        setIsLoading(false);
    };
  }, []);

  const handleReset = useCallback(() => {
    setImage(null);
    setResults(null);
    setError(null);
    setIsLoading(false);
    setIsCameraOpen(false);
  }, []);

  const useSampleData = () => {
    setImage('https://picsum.photos/seed/calligraphy/800/600'); 
    setResults(sampleData);
    setError(null);
    setIsLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 dark:bg-gray-900 dark:text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          {!image && !isLoading && (
            isCameraOpen ? (
                <CameraCapture 
                    onCapture={handleImageUpload} 
                    onClose={() => setIsCameraOpen(false)} 
                />
            ) : (
            <div className="text-center">
              <ImageUploader onImageUpload={handleImageUpload} />
              <div className="my-4 flex items-center justify-center">
                <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                <span className="mx-4 text-sm text-gray-500 dark:text-gray-400">または</span>
                <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
              </div>
              <div className="flex justify-center gap-4">
                <button
                  onClick={useSampleData}
                  className="px-6 py-2 bg-indigo-500 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition duration-200"
                >
                  サンプルデータで試す
                </button>
                 <button
                  onClick={() => setIsCameraOpen(true)}
                  className="flex items-center gap-2 px-6 py-2 bg-teal-500 text-white font-semibold rounded-lg shadow-md hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 transition duration-200"
                >
                  <CameraIcon className="h-5 w-5" />
                  カメラで撮影
                </button>
              </div>
            </div>
            )
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-64">
              <Spinner />
              <p className="mt-4 text-lg font-semibold text-gray-600 dark:text-gray-300">
                AIが作品を評価中です...
              </p>
            </div>
          )}

          {error && (
            <div className="text-center p-8">
              <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold">エラーが発生しました。</strong>
                <span className="block sm:inline ml-2">{error}</span>
              </div>
              <button
                onClick={handleReset}
                className="mt-6 px-6 py-2 bg-blue-500 text-white font-semibold rounded-lg shadow-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-75 transition duration-200"
              >
                やり直す
              </button>
            </div>
          )}

          {image && results && !isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col items-center">
                <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">アップロード画像</h2>
                <img
                  src={image}
                  alt="Uploaded calligraphy"
                  className="rounded-lg shadow-xl w-full h-auto object-contain max-h-[500px]"
                />
                 <button
                    onClick={handleReset}
                    className="mt-6 px-6 py-2 bg-gray-500 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition duration-200"
                >
                    別の画像を評価する
                </button>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">AI評価結果</h2>
                <ResultsDisplay results={results} imageSrc={image} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;