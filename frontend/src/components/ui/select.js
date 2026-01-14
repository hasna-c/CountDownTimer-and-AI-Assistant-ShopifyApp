import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export const Select = ({ value, onValueChange, children }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      {React.Children.map(children, (child) =>
        React.cloneElement(child, {
          value,
          onValueChange,
          open,
          setOpen
        })
      )}
    </div>
  );
};

export const SelectTrigger = React.forwardRef(
  ({ children, value, open, setOpen, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      onClick={() => setOpen(!open)}
      className="flex h-10 w-full items-center justify-between rounded-md border bg-white px-3 py-2"
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { value })
      )}
      <ChevronDown className="h-4 w-4 opacity-50" />
    </button>
  )
);

SelectTrigger.displayName = "SelectTrigger";

export const SelectValue = ({ placeholder, value }) => {
  return <span>{value || placeholder}</span>;
};

export const SelectContent = ({
  children,
  open,
  onValueChange,
  setOpen
}) => {
  if (!open) return null;

  return (
    <div className="absolute z-10 mt-2 w-full rounded-md border bg-white shadow">
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { onValueChange, setOpen })
      )}
    </div>
  );
};

export const SelectItem = ({
  value,
  onValueChange,
  setOpen,
  children
}) => (
  <button
    type="button"
    className="w-full px-3 py-2 text-left hover:bg-purple-50"
    onClick={() => {
      onValueChange(value);
      setOpen(false);
    }}
  >
    {children}
  </button>
);
