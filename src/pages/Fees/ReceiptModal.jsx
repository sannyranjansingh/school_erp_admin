import { useRef } from 'react';
import { FiX, FiDownload, FiPrinter, FiCheckCircle } from 'react-icons/fi';
import { formatCurrency, formatDate, getPaymentModeIcon } from '../../utils/feeUtils';
import styles from './ReceiptModal.module.css';

const ReceiptModal = ({ payment, onClose }) => {
  const receiptRef = useRef();

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const receiptContent = receiptRef.current.innerHTML;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Payment Receipt - ${payment.receiptNo}</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; }
            .receipt { max-width: 600px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; }
            .school-name { font-size: 24px; font-weight: bold; color: #6366f1; }
            .receipt-title { font-size: 20px; margin: 10px 0; }
            .details { border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .label { color: #64748b; }
            .value { font-weight: 600; color: #1e293b; }
            .amount { font-size: 18px; color: #10b981; }
            .footer { margin-top: 30px; text-align: center; color: #94a3b8; }
          </style>
        </head>
        <body>
          ${receiptContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownload = () => {
    // In a real app, you might generate a PDF here
    // For now, we'll just print
    handlePrint();
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Payment Receipt</h2>
          <div className={styles.headerActions}>
            <button onClick={handlePrint} className={styles.actionBtn} title="Print">
              <FiPrinter />
            </button>
            <button onClick={handleDownload} className={styles.actionBtn} title="Download">
              <FiDownload />
            </button>
            <button onClick={onClose} className={styles.closeBtn}>
              <FiX />
            </button>
          </div>
        </div>

        <div className={styles.receipt} ref={receiptRef}>
          {/* School Header */}
          <div className={styles.receiptHeader}>
            <h1 className={styles.schoolName}>School ERP</h1>
            <p>123 Education Street, City - 400001</p>
            <p>Phone: +91 98765 43210 | Email: school@erp.com</p>
          </div>

          {/* Receipt Title */}
          <div className={styles.receiptTitle}>
            <h2>PAYMENT RECEIPT</h2>
            <div className={styles.receiptNo}>
              Receipt No: <strong>{payment.receiptNo}</strong>
            </div>
          </div>

          {/* Success Badge */}
          <div className={styles.successBadge}>
            <FiCheckCircle />
            <span>Payment Successful</span>
          </div>

          {/* Student Details */}
          <div className={styles.section}>
            <h3>Student Details</h3>
            <div className={styles.detailsGrid}>
              <div className={styles.detailRow}>
                <span className={styles.label}>Student Name:</span>
                <span className={styles.value}>{payment.studentId?.name}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Student ID:</span>
                <span className={styles.value}>{payment.studentId?.studentId}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Roll Number:</span>
                <span className={styles.value}>#{payment.studentId?.rollNo}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Class:</span>
                <span className={styles.value}>
                  Class {payment.feeId?.classId?.className} - Section {payment.feeId?.sectionId?.sectionName}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className={styles.section}>
            <h3>Payment Details</h3>
            <div className={styles.detailsGrid}>
              <div className={styles.detailRow}>
                <span className={styles.label}>Payment Date:</span>
                <span className={styles.value}>{formatDate(payment.paymentDate)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Payment Mode:</span>
                <span className={styles.value}>
                  {getPaymentModeIcon(payment.paymentMode)} {payment.paymentMode}
                </span>
              </div>
              {payment.paymentMode === 'CHEQUE' && (
                <>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Cheque No:</span>
                    <span className={styles.value}>{payment.chequeDetails?.chequeNo}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Bank Name:</span>
                    <span className={styles.value}>{payment.chequeDetails?.bankName}</span>
                  </div>
                </>
              )}
              {payment.paymentMode === 'ONLINE' && (
                <>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Transaction ID:</span>
                    <span className={styles.value}>{payment.onlineDetails?.transactionId}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Gateway:</span>
                    <span className={styles.value}>{payment.onlineDetails?.paymentGateway}</span>
                  </div>
                </>
              )}
              {payment.paymentMode === 'CARD' && (
                <>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Card Type:</span>
                    <span className={styles.value}>{payment.cardDetails?.cardType}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Last 4 Digits:</span>
                    <span className={styles.value}>XXXX-{payment.cardDetails?.lastFourDigits}</span>
                  </div>
                </>
              )}
              <div className={styles.detailRow}>
                <span className={styles.label}>Payment For:</span>
                <span className={styles.value}>
                  {payment.paymentFor?.term || 'General'} 
                  {payment.paymentFor?.month && ` - ${payment.paymentFor.month}`}
                </span>
              </div>
              {payment.paymentFor?.description && (
                <div className={styles.detailRow}>
                  <span className={styles.label}>Description:</span>
                  <span className={styles.value}>{payment.paymentFor.description}</span>
                </div>
              )}
            </div>
          </div>

          {/* Amount Section */}
          <div className={styles.amountSection}>
            <div className={styles.amountRow}>
              <span>Amount Paid:</span>
              <span className={styles.amount}>{formatCurrency(payment.amount)}</span>
            </div>
            {payment.lateFee > 0 && (
              <div className={styles.amountRow}>
                <span>Late Fee:</span>
                <span className={styles.lateFee}>{formatCurrency(payment.lateFee)}</span>
              </div>
            )}
            {payment.concession > 0 && (
              <div className={styles.amountRow}>
                <span>Concession:</span>
                <span className={styles.concession}>-{formatCurrency(payment.concession)}</span>
              </div>
            )}
            <div className={styles.totalRow}>
              <span>Total:</span>
              <span>{formatCurrency(payment.amount)}</span>
            </div>
          </div>

          {/* Remarks */}
          {payment.remarks && (
            <div className={styles.remarks}>
              <strong>Remarks:</strong> {payment.remarks}
            </div>
          )}

          {/* Footer */}
          <div className={styles.receiptFooter}>
            <div className={styles.signature}>
              <p>Authorized Signature</p>
              <div className={styles.signatureLine}></div>
            </div>
            <div className={styles.stamp}>
              <p>School ERP</p>
              <p>Authorized Copy</p>
            </div>
          </div>

          <div className={styles.generatedBy}>
            Generated on: {formatDate(new Date())} | Recorded by: {payment.recordedBy?.name || 'System'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;