import React from 'react';

interface FileUploadProps {
  label: string;
  onFileSelect: (file: File) => void;
  accept?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ label, onFileSelect, accept = '.psd' }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="file-upload">
      <label className="file-upload-label">
        {label}
        <input
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="file-upload-input"
        />
      </label>
    </div>
  );
};

