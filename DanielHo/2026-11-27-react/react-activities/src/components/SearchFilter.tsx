type SearchFilterProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function SearchFilter({
  value,
  onChange,
}: SearchFilterProps) {
  return (
    <input
      type="text"
      placeholder="Search..."
      value={value}
      onChange={(e) =>
        onChange(e.target.value)
      }
    />
  );
}