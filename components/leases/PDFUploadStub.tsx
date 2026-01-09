"use client";

import { Upload, FileText } from "lucide-react";
import { useState } from "react";

export function PDFUploadStub() {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState<File | null>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Lease Extraction (PDF)</h3>

            <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}
          ${file ? 'bg-emerald-50 border-emerald-500' : ''}
        `}
                onDragOver={handleDragOver}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
            >
                {!file ? (
                    <>
                        <div className="bg-slate-100 p-3 rounded-full inline-block mb-3">
                            <Upload className="w-6 h-6 text-slate-500" />
                        </div>
                        <p className="text-slate-600 font-medium">Drag & Drop Lease PDF</p>
                        <p className="text-xs text-slate-400 mt-1">AI will extract Tenant Name, Dates, and Rent</p>
                    </>
                ) : (
                    <div className="flex flex-col items-center">
                        <FileText className="w-8 h-8 text-emerald-600 mb-2" />
                        <p className="text-slate-800 font-medium">{file.name}</p>
                        <p className="text-xs text-emerald-600 mt-1">Ready to Extract</p>
                    </div>
                )}
            </div>

            {file && (
                <button className="mt-4 w-full py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                    Run OCR & Extract
                </button>
            )}
        </div>
    );
}
