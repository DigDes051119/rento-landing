import { IPhone3D } from '../components/IPhone3D';

export function PhoneShowcaseSection() {
  return (
    <section className="relative mx-auto flex min-h-screen max-w-[1920px] items-center justify-center overflow-hidden bg-white px-6 py-16">
      <div className="relative w-full max-w-4xl">
        <div className="pointer-events-none absolute inset-0 rounded-full bg-[#E6F2FD]/70 blur-3xl" />
        <IPhone3D />
      </div>
    </section>
  );
}
