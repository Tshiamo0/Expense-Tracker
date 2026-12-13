import { useApp } from '../context/AppContext.jsx';
import Modal from './ui/Modal.jsx';
import TransactionForm from './TransactionForm.jsx';

/** App-wide add/edit dialog, opened via openTransactionForm() from anywhere. */
export default function TransactionFormModal() {
  const { form, closeTransactionForm, addTransaction, updateTransaction, currency } = useApp();
  const { open, transaction, defaultType } = form;

  const handleSubmit = (values) => {
    if (transaction) updateTransaction(transaction.id, values);
    else addTransaction(values);
    closeTransactionForm();
  };

  return (
    <Modal
      open={open}
      onClose={closeTransactionForm}
      title={transaction ? 'Edit transaction' : 'New transaction'}
      description={transaction ? 'Update the details below.' : 'Record income or an expense.'}
    >
      {open && (
        <TransactionForm
          key={transaction?.id ?? 'new'}
          transaction={transaction}
          defaultType={defaultType}
          currency={currency}
          onSubmit={handleSubmit}
          onCancel={closeTransactionForm}
        />
      )}
    </Modal>
  );
}
