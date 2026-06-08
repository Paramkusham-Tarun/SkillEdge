interface ToastProps {
  msg: string;
  visible: boolean;
}

export default function Toast({ msg, visible }: ToastProps) {
  return (
    <div className={`toast ${visible ? 'show' : ''}`} role="status" aria-live="polite">
      <i className="ti ti-check" aria-hidden="true" />
      <span>{msg}</span>
    </div>
  );
}
