type LoaderProps = {
  label?: string;
};

export default function Loader({ label = "Loading" }: LoaderProps) {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
      role="status"
      aria-label={label}
    />
  );
}
