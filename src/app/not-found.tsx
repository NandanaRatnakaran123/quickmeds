import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <Link href="/" className="link">Back to home</Link>
    </>
  );
}
