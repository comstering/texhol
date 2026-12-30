import React, { useState } from 'react';

interface EditableTextProps {
  text: string;
  onSave: (newText: string) => void;
  className?: string;
  isAdmin: boolean;
  placeholder?: string;
}

export const EditableText: React.FC<EditableTextProps> = ({ text, onSave, className, isAdmin, placeholder }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(text);

  const handleBlur = () => {
    setIsEditing(false);
    if (value.trim() && value !== text) {
      onSave(value.trim());
    } else {
      setValue(text);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setValue(text);
    }
  };

  if (isEditing && isAdmin) {
    return (
      <input
        autoFocus
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={`bg-white/10 border border-white/20 rounded-sm px-2 py-0.5 text-[10px] focus:outline-none focus:border-white/40 text-white/60 font-mono ${className}`}
      />
    );
  }

  return (
    <p
      onClick={() => isAdmin && setIsEditing(true)}
      className={`${isAdmin ? 'cursor-pointer hover:text-white/80' : 'cursor-default'} transition-colors ${className}`}
    >
      {text}
    </p>
  );
};

export default EditableText;
