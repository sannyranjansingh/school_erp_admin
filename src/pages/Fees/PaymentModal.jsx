import { useState, useEffect } from 'react';
import { FiX, FiDollarSign, FiCreditCard, FiCalendar, FiUser, FiHash } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { recordPayment } from '../../services/feeApi';
import { formatCurrency, months, paymentTerms } from '../../utils/feeUtils';
import styles from './PaymentModal.module.css';

const PaymentModal = ({ fee, onClose, onSuccess }) => {
  const [submitting, setSubmitting] = useState(false);
  
  // Safe values with defaults
  const dueAmount = fee?.dueAmount ?? 0;
  const totalFees = fee?.totalFees ?? 0;
  const paidAmount = fee?.paidAmount ?? 0;
  const calculatedDue = totalFees - paidAmount;
  
  // Use the correct due amount
  const actualDueAmount = dueAmount > 0 ? dueAmount : calculatedDue;

  console.log('PaymentModal - Fee data:', { 
    dueAmount, 
    totalFees, 
    paidAmount, 
    calculatedDue,
    actualDueAmount,
    fee 
  });

  const [formData, setFormData] = useState({
    amount: actualDueAmount || '',
    paymentMode: 'CASH',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentFor: {
      term: '',
      month: '',
      description: ''
    },
    remarks: '',
    // Cheque details
    chequeDetails: {
      chequeNo: '',
      bankName: '',
      chequeDate: ''
    },
    // Online details
    onlineDetails: {
      transactionId: '',
      paymentGateway: '',
      bankReference: ''
    },
    // Card details
    cardDetails: {
      cardType: '',
      lastFourDigits: '',
      transactionId: ''
    }
  });

  // Update form when fee changes
  useEffect(() => {
    if (fee) {
      setFormData(prev => ({
        ...prev,
        amount: actualDueAmount || ''
      }));
    }
  }, [fee, actualDueAmount]);

  const [showChequeFields, setShowChequeFields] = useState(false);
  const [showOnlineFields, setShowOnlineFields] = useState(false);
  const [showCardFields, setShowCardFields] = useState(false);

  const handlePaymentModeChange = (mode) => {
    setFormData({ ...formData, paymentMode: mode });
    setShowChequeFields(mode === 'CHEQUE');
    setShowOnlineFields(mode === 'ONLINE');
    setShowCardFields(mode === 'CARD');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handlePaymentForChange = (field, value) => {
    setFormData({
      ...formData,
      paymentFor: {
        ...formData.paymentFor,
        [field]: value
      }
    });
  };
const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Log the actual fee data being sent
  console.log('PaymentModal - Submitting payment:', {
    formData,
    actualDueAmount,
    fee
  });
  
  // Validate amount using the calculated due amount
  if (formData.amount > actualDueAmount) {
    toast.error(`Amount cannot exceed due amount (${formatCurrency(actualDueAmount)})`);
    return;
  }

  if (formData.amount <= 0) {
    toast.error('Please enter a valid amount');
    return;
  }

  try {
    setSubmitting(true);
    
    // Add the calculated due amount to the request if needed
    const paymentData = {
      ...formData,
      // Include calculated due amount in the request
      calculatedDueAmount: actualDueAmount
    };
    
    await recordPayment(fee._id, paymentData);
    toast.success('Payment recorded successfully!');
    onSuccess();
  } catch (error) {
    console.error('Payment error:', error);
    toast.error(error.message || 'Failed to record payment');
  } finally {
    setSubmitting(false);
  }
};
  // If no fee data, show loading or error
  if (!fee) {
    return (
      <div className={styles.modalOverlay} onClick={onClose}>
        <div className={styles.modal}>
          <div className={styles.modalHeader}>
            <h2>Error</h2>
            <button onClick={onClose} className={styles.closeBtn}>
              <FiX />
            </button>
          </div>
          <div className={styles.modalContent}>
            <p>No fee data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Collect Payment</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <div className={styles.studentSummary}>
          <div className={styles.summaryItem}>
            <FiUser />
            <div>
              <span className={styles.label}>Student</span>
              <span className={styles.value}>{fee.studentId?.name || 'N/A'}</span>
            </div>
          </div>
          <div className={styles.summaryItem}>
            <FiHash />
            <div>
              <span className={styles.label}>Roll No</span>
              <span className={styles.value}>#{fee.studentId?.rollNo || 'N/A'}</span>
            </div>
          </div>
          <div className={styles.summaryItem}>
            <FiDollarSign />
            <div>
              <span className={styles.label}>Due Amount</span>
              <span className={styles.value}>{formatCurrency(actualDueAmount)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Payment Amount */}
          <div className={styles.formGroup}>
            <label>Payment Amount *</label>
            <div className={styles.amountInput}>
              <span className={styles.currencySymbol}>₹</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                min="1"
                max={actualDueAmount}
                step="any"
                required
                placeholder="Enter amount"
              />
            </div>
            <div className={styles.quickAmounts}>
              {[1000, 2000, 5000, 10000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setFormData({ ...formData, amount: amt })}
                  className={styles.quickAmountBtn}
                  disabled={amt > actualDueAmount}
                >
                  ₹{amt}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFormData({ ...formData, amount: actualDueAmount })}
                className={styles.quickAmountBtn}
              >
                Full Amount (₹{actualDueAmount})
              </button>
            </div>
            <div className={styles.dueInfo}>
              Maximum due: {formatCurrency(actualDueAmount)}
            </div>
          </div>

          {/* Payment Mode */}
          <div className={styles.formGroup}>
            <label>Payment Mode *</label>
            <div className={styles.paymentModes}>
              <button
                type="button"
                className={`${styles.modeBtn} ${formData.paymentMode === 'CASH' ? styles.active : ''}`}
                onClick={() => handlePaymentModeChange('CASH')}
              >
                💵 Cash
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${formData.paymentMode === 'CHEQUE' ? styles.active : ''}`}
                onClick={() => handlePaymentModeChange('CHEQUE')}
              >
                📝 Cheque
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${formData.paymentMode === 'ONLINE' ? styles.active : ''}`}
                onClick={() => handlePaymentModeChange('ONLINE')}
              >
                🌐 Online
              </button>
              <button
                type="button"
                className={`${styles.modeBtn} ${formData.paymentMode === 'CARD' ? styles.active : ''}`}
                onClick={() => handlePaymentModeChange('CARD')}
              >
                💳 Card
              </button>
            </div>
          </div>

          {/* Cheque Fields */}
          {showChequeFields && (
            <div className={styles.dynamicFields}>
              <h4>Cheque Details</h4>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Cheque Number</label>
                  <input
                    type="text"
                    name="chequeDetails.chequeNo"
                    value={formData.chequeDetails.chequeNo}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Bank Name</label>
                  <input
                    type="text"
                    name="chequeDetails.bankName"
                    value={formData.chequeDetails.bankName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>Cheque Date</label>
                <input
                  type="date"
                  name="chequeDetails.chequeDate"
                  value={formData.chequeDetails.chequeDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          {/* Online Fields */}
          {showOnlineFields && (
            <div className={styles.dynamicFields}>
              <h4>Online Payment Details</h4>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Transaction ID</label>
                  <input
                    type="text"
                    name="onlineDetails.transactionId"
                    value={formData.onlineDetails.transactionId}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Payment Gateway</label>
                  <select
                    name="onlineDetails.paymentGateway"
                    value={formData.onlineDetails.paymentGateway}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Gateway</option>
                    <option value="RAZORPAY">Razorpay</option>
                    <option value="PAYU">PayU</option>
                    <option value="PHONEPE">PhonePe</option>
                    <option value="GOOGLE_PAY">Google Pay</option>
                    <option value="PAYTM">Paytm</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>Bank Reference (Optional)</label>
                <input
                  type="text"
                  name="onlineDetails.bankReference"
                  value={formData.onlineDetails.bankReference}
                  onChange={handleChange}
                />
              </div>
            </div>
          )}

          {/* Card Fields */}
          {showCardFields && (
            <div className={styles.dynamicFields}>
              <h4>Card Details</h4>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Card Type</label>
                  <select
                    name="cardDetails.cardType"
                    value={formData.cardDetails.cardType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Card Type</option>
                    <option value="VISA">Visa</option>
                    <option value="MASTERCARD">Mastercard</option>
                    <option value="RUPAY">RuPay</option>
                    <option value="AMEX">American Express</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Last 4 Digits</label>
                  <input
                    type="text"
                    name="cardDetails.lastFourDigits"
                    value={formData.cardDetails.lastFourDigits}
                    onChange={handleChange}
                    maxLength="4"
                    pattern="[0-9]{4}"
                    placeholder="1234"
                    required
                  />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>Transaction ID</label>
                <input
                  type="text"
                  name="cardDetails.transactionId"
                  value={formData.cardDetails.transactionId}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          {/* Payment For */}
          <div className={styles.formGroup}>
            <label>Payment For</label>
            <div className={styles.formRow}>
              <select
                value={formData.paymentFor.term}
                onChange={(e) => handlePaymentForChange('term', e.target.value)}
                className={styles.select}
              >
                <option value="">Select Term</option>
                {paymentTerms.map(term => (
                  <option key={term.value} value={term.value}>
                    {term.label}
                  </option>
                ))}
              </select>

              <select
                value={formData.paymentFor.month}
                onChange={(e) => handlePaymentForChange('month', e.target.value)}
                className={styles.select}
              >
                <option value="">Select Month</option>
                {months.map(month => (
                  <option key={month} value={month}>{month}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              placeholder="Description (Optional)"
              value={formData.paymentFor.description}
              onChange={(e) => handlePaymentForChange('description', e.target.value)}
              className={styles.input}
            />
          </div>

          {/* Payment Date */}
          <div className={styles.formGroup}>
            <label>Payment Date</label>
            <input
              type="date"
              name="paymentDate"
              value={formData.paymentDate}
              onChange={handleChange}
              className={styles.input}
            />
          </div>

          {/* Remarks */}
          <div className={styles.formGroup}>
            <label>Remarks (Optional)</label>
            <textarea
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              rows="3"
              placeholder="Any additional notes..."
              className={styles.textarea}
            />
          </div>

          {/* Form Actions */}
          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={submitting}
            >
              <FiCreditCard /> {submitting ? 'Processing...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;