export function GridBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div
        className="absolute inset-0 bg-grid-lines"
        style={{ backgroundSize: "48px 48px" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 500px at 10% -10%, rgba(16,185,129,0.10), transparent 60%), radial-gradient(700px 400px at 90% 10%, rgba(34,211,238,0.08), transparent 60%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center bottom, rgba(7,9,12,0) 50%, #07090c 85%)",
        }}
      />
    </div>
  );
}
