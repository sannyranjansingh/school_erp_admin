import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FiArrowLeft,
  FiDollarSign,
  FiCalendar,
  FiUser,
  FiPhone,
  FiMapPin,
  FiBookOpen,
  FiCreditCard,
  FiDownload,
  FiPrinter,
  FiCheckCircle,
  FiClock,
  FiAlertCircle
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getStudentFee, getPayments } from '../../services/feeApi';
import { formatCurrency, formatDate, getStatusColor, getStatusBgColor } from '../../utils/feeUtils';
import Loader from '../../components/Common/Loader';
import PaymentModal from './PaymentModal';
import ReceiptModal from './ReceiptModal';
import styles from './StudentFeeDetails.module.css';

const StudentFeeDetails = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [fee, setFee] = useState(null);
  const [payments, setPayments] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [studentId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const feeData = await getStudentFee(studentId);
      console.log('Fee data from API:', feeData); // Debug log
      
      setFee(feeData);
      
      // Fetch payment history
      const paymentsData = await getPayments({ studentId });
      console.log('Payments data:', paymentsData); // Debug log
      
      setPayments(paymentsData);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch student fee details');
      navigate('/fees');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    fetchData();
    toast.success('Payment recorded successfully');
  };

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment);
    setShowReceiptModal(true);
  };

  if (loading) return <Loader fullPage />;

  if (!fee) {
    return (
      <div className={styles.container}>
        <div className={styles.errorState}>
          <FiAlertCircle size={48} />
          <h3>No Fee Record Found</h3>
          <p>This student doesn't have any fee record yet.</p>
          <button onClick={() => navigate('/fees')} className={styles.backBtn}>
            <FiArrowLeft /> Back to Fees
          </button>
        </div>
      </div>
    );
  }

  // Safe values with defaults
  const totalFees = fee?.totalFees || 0;
  const paidAmount = fee?.paidAmount || 0;
  const dueAmount = fee?.dueAmount || (totalFees - paidAmount);
  const shouldShowPayButton = dueAmount >= 0 || totalFees > paidAmount;

  console.log('Calculated values:', { totalFees, paidAmount, dueAmount, shouldShowPayButton });

  const paymentProgress = totalFees > 0 ? (paidAmount / totalFees) * 100 : 0;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <button onClick={() => navigate('/fees')} className={styles.backButton}>
          <FiArrowLeft /> Back to Fees
        </button>
        <h1 className={styles.title}>Student Fee Details</h1>
      </div>

      {/* Student Info Card */}
      <div className={styles.studentCard}>
        <div className={styles.studentAvatar}>
          {fee.studentId?.name?.charAt(0).toUpperCase()}
        </div>
        <div className={styles.studentInfo}>
          <h2>{fee.studentId?.name}</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <FiUser />
              <span>Father: {fee.studentId?.fatherName || 'N/A'}</span>
            </div>
            <div className={styles.infoItem}>
              <FiBookOpen />
              <span>Class {fee.classId?.className} - Section {fee.sectionId?.sectionName}</span>
            </div>
            <div className={styles.infoItem}>
              <FiPhone />
              <span>{fee.studentId?.phone || 'No phone'}</span>
            </div>
            <div className={styles.infoItem}>
              <FiMapPin />
              <span>{fee.studentId?.address || 'No address'}</span>
            </div>
          </div>
        </div>
        <div className={styles.studentStatus}>
          <span 
            className={styles.statusBadge}
            style={{
              background: getStatusBgColor(fee.status),
              color: getStatusColor(fee.status)
            }}
          >
            {fee.status}
          </span>
          <span className={styles.studentId}>ID: {fee.studentId?.studentId}</span>
          <span className={styles.rollNo}>Roll No: #{fee.studentId?.rollNo}</span>
        </div>
      </div>

      {/* Fee Summary Cards */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon} style={{ background: '#e0e7ff', color: '#6366f1' }}>
            <FiDollarSign />
          </div>
          <div className={styles.summaryInfo}>
            <span className={styles.summaryLabel}>Total Fees</span>
            <span className={styles.summaryValue}>{formatCurrency(totalFees)}</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon} style={{ background: '#d1fae5', color: '#10b981' }}>
            <FiCheckCircle />
          </div>
          <div className={styles.summaryInfo}>
            <span className={styles.summaryLabel}>Paid Amount</span>
            <span className={styles.summaryValue}>{formatCurrency(paidAmount)}</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon} style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FiAlertCircle />
          </div>
          <div className={styles.summaryInfo}>
            <span className={styles.summaryLabel}>Due Amount</span>
            <span className={styles.summaryValue}>{formatCurrency(dueAmount)}</span>
          </div>
        </div>

        <div className={styles.summaryCard}>
          <div className={styles.summaryIcon} style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FiCalendar />
          </div>
          <div className={styles.summaryInfo}>
            <span className={styles.summaryLabel}>Due Date</span>
            <span className={styles.summaryValue}>{formatDate(fee.dueDate)}</span>
          </div>
        </div>
      </div>

      {/* Payment Progress */}
      <div className={styles.progressSection}>
        <div className={styles.progressHeader}>
          <h3>Payment Progress</h3>
          {shouldShowPayButton ? (
            <button 
              onClick={() => setShowPaymentModal(true)}
              className={styles.payNowBtn}
            >
              <FiCreditCard /> Pay Now
            </button>
          ) : (
            <span className={styles.fullyPaidBadge}>
              <FiCheckCircle /> Fully Paid
            </span>
          )}
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill}
            style={{ width: `${paymentProgress}%` }}
          ></div>
        </div>
        <div className={styles.progressStats}>
          <span>Paid: {formatCurrency(paidAmount)}</span>
          <span>Due: {formatCurrency(dueAmount)}</span>
          <span>{paymentProgress.toFixed(1)}% Complete</span>
        </div>
      </div>

      {/* Payment History */}
      <div className={styles.historySection}>
        <h3>Payment History</h3>
        
        {payments.length > 0 ? (
          <div className={styles.paymentsList}>
            {payments.map((payment, index) => (
              <div key={payment._id} className={styles.paymentItem}>
                <div className={styles.paymentLeft}>
                  <div className={styles.paymentIcon}>
                    {index === 0 ? '🆕' : '📅'}
                  </div>
                  <div className={styles.paymentInfo}>
                    <div className={styles.paymentAmount}>
                      {formatCurrency(payment.amount)}
                    </div>
                    <div className={styles.paymentMeta}>
                      <span>{formatDate(payment.paymentDate)}</span>
                      <span>•</span>
                      <span>{payment.paymentMode}</span>
                      {payment.paymentFor?.term && (
                        <>
                          <span>•</span>
                          <span>{payment.paymentFor.term}</span>
                        </>
                      )}
                    </div>
                    {payment.receiptNo && (
                      <div className={styles.receiptNo}>Receipt: {payment.receiptNo}</div>
                    )}
                  </div>
                </div>
                <div className={styles.paymentRight}>
                  <button
                    onClick={() => handleViewReceipt(payment)}
                    className={styles.receiptBtn}
                    title="View Receipt"
                  >
                    <FiDownload />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noPayments}>
            <FiClock size={32} />
            <p>No payment records found</p>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          fee={fee}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {/* Receipt Modal */}
      {showReceiptModal && selectedPayment && (
        <ReceiptModal
          payment={selectedPayment}
          onClose={() => {
            setShowReceiptModal(false);
            setSelectedPayment(null);
          }}
        />
      )}
    </div>
  );
};

export default StudentFeeDetails;

