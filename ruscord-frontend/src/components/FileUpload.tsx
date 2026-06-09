import React, { useState, useRef } from "react";
import { filesAPI } from "../services/api";
import { formatFileSize } from "../utils/format";
import styles from "./FileUpload.module.css";

interface FileUploadProps {
  onFileUploaded?: (fileId: string, url: string) => void;
  onError?: (error: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUploaded, onError }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      onError?.("Файл слишком большой (макс 50MB)");
      return;
    }

    setIsUploading(true);
    setProgress(0);

    try {
      const response = await filesAPI.uploadFile(file);
      onFileUploaded?.(response.data.id, response.data.s3Url);
      setProgress(100);
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Ошибка загрузки файла";
      onError?.(errorMessage);
      console.error("File upload error:", error);
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className={styles.fileUpload}>
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        disabled={isUploading}
        className={styles.input}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className={styles.button}
        title="Загрузить файл"
      >
        📎
      </button>
      {isUploading && (
        <div className={styles.progress}>
          <div
            className={styles.progressBar}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default FileUpload;
