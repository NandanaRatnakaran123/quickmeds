import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-12 bg-teal-800 text-teal-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <p className="mb-2 text-lg font-bold text-white">Quick<span className="text-teal-200">Meds</span></p>
          <p>Your neighbourhood medical store, online.</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="mb-1 font-semibold text-white">Explore</p>
          <Link href="/products">Medicines</Link>
          <Link href="/prescriptions">Upload prescription</Link>
          <Link href="/orders">Your orders</Link>
        </div>
        <div>
          <p className="mb-2 font-semibold text-white">Please note</p>
          <p>
            Prescription medicines are dispensed only after pharmacist verification. Consult a doctor or pharmacist
            before taking any medicine or switching to a substitute.
          </p>
        </div>
      </div>
    </footer>
  );
}
