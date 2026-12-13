import { useApp } from '../context/AppContext.jsx';
import Modal from './ui/Modal.jsx';
import Button from './ui/Button.jsx';

/** App-wide confirmation dialog, driven by confirm({ title, message, onConfirm }). */
export default function ConfirmDialog() {
  const { confirmState, closeConfirm } = useApp();
  const open = Boolean(confirmState);

  const handleConfirm = () => {
    confirmState.onConfirm();
    closeConfirm();
  };

  return (
    <Modal open={open} onClose={closeConfirm} title={confirmState?.title ?? ''} size="sm">
      {open && (
        <>
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{confirmState.message}</p>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={closeConfirm} data-autofocus>
              Cancel
            </Button>
            <Button variant={confirmState.tone === 'danger' ? 'danger' : 'primary'} onClick={handleConfirm}>
              {confirmState.confirmLabel ?? 'Confirm'}
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
