import React, { useState } from 'react';

interface EditableNameProps {
  name: string;
  onSave: (newName: string) => void;
  className?: string;
  isAdmin: boolean;
}

export const EditableName: React.FC<EditableNameProps> = ({ name, onSave, className, isAdmin }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(name);

  const handleBlur = () => {
    setIsEditing(false);
    if (value.trim() && value !== name) {
      onSave(value.trim());
    } else {
      setValue(name);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setValue(name);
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
        className={`bg-white/10 border border-white/20 rounded-sm px-1 py-0.5 text-sm focus:outline-none focus:border-white/40 text-white w-full ${className}`}
      />
    );
  }

  return (
    <p
      onClick={() => isAdmin && setIsEditing(true)}
      className={`${isAdmin ? 'cursor-pointer hover:text-brand-silver' : 'cursor-default'} transition-colors ${className}`}
    >
      {name}
    </p>
  );
};

export default EditableName;
