import { useEffect, useRef } from "react";
import QRCode from "qrcode";

export default function ProductQr(props) {
  const { value, size = 180 } = props;
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !value) {
      return;
    }

    QRCode.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 1,
      color: { dark: "#163A4A", light: "#FFFFFF" },
    });
  }, [value, size]);

  if (!value) {
    return (
      <div
        className="rounded-2xl bg-surface-subtle border border-border-subtle flex items-center justify-center text-text-muted text-[12px]"
        style={{ width: size, height: size }}
      >
        QR belum tersedia
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-border-subtle p-3 inline-block">
      <canvas ref={canvasRef} />
    </div>
  );
}
