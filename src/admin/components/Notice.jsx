export default function Notice({ message }) {
  return <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{message}</p>;
}
