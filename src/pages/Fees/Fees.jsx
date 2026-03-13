import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiDollarSign, 
  FiSearch, 
  FiFilter, 
  FiDownload,
  FiEye,
  FiCreditCard,
  FiPieChart,
  FiCalendar,
  FiUsers,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiXCircle
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getFees, getDueFeesReport } from '../../services/feeApi';
import { getClasses, getSectionsByClass } from '../../services/classApi';
import Loader from '../../components/Common/Loader';
import PaymentModal from './PaymentModal';
import ReceiptModal from './ReceiptModal';
import { formatCurrency, formatDate, getStatusColor, getStatusBgColor, calculateDueDays } from '../../utils/feeUtils';
import styles from './Fees.module.css';

const Fees = () => {
  const navigate = useNavigate();
  
  // State
  const [fees, setFees] = useState([]);
  const [filteredFees, setFilteredFees] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [stats, setStats] = useState({
    totalFees: 0,
    totalPaid: 0,
    totalDue: 0,
    paidCount: 0,
    partialCount: 0,
    pendingCount: 0,
    overdueCount: 0
  });
  
  // Filters
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  
  // UI States
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchSections(selectedClass);
    }
  }, [selectedClass]);

  useEffect(() => {
    fetchFees();
  }, [selectedClass, selectedSection, selectedStatus]);

  useEffect(() => {
    filterFees();
  }, [searchTerm, dateRange, fees]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [classesData] = await Promise.all([
        getClasses()
      ]);
      setClasses(classesData);
    } catch (error) {
      toast.error('Failed to fetch initial data');
    } finally {
      setLoading(false);
    }
  };

  const fetchSections = async (classId) => {
    try {
      const data = await getSectionsByClass(classId);
      setSections(data);
    } catch (error) {
      toast.error('Failed to fetch sections');
    }
  };

  const fetchFees = async () => {
    try {
      setLoading(true);
      const filters = {};
      if (selectedClass) filters.classId = selectedClass;
      if (selectedSection) filters.sectionId = selectedSection;
      if (selectedStatus) filters.status = selectedStatus;
      
      const data = await getFees(filters);
      setFees(data.data || []);
      setStats(data.stats || {});
      setFilteredFees(data.data || []);
    } catch (error) {
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const filterFees = () => {
    let filtered = [...fees];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(fee => 
        fee.studentId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fee.studentId?.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        fee.studentId?.rollNo?.toString().includes(searchTerm)
      );
    }

    // Apply date range filter
    if (dateRange.from) {
      filtered = filtered.filter(fee => 
        new Date(fee.dueDate) >= new Date(dateRange.from)
      );
    }
    if (dateRange.to) {
      filtered = filtered.filter(fee => 
        new Date(fee.dueDate) <= new Date(dateRange.to)
      );
    }

    setFilteredFees(filtered);
    setCurrentPage(1);
  };

  const handleViewDetails = (fee) => {
    navigate(`/fees/student/${fee.studentId?._id}`);
  };

  const handleCollectPayment = (fee) => {
    setSelectedFee(fee);
    setShowPaymentModal(true);
  };

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment);
    setShowReceiptModal(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    setSelectedFee(null);
    fetchFees();
    toast.success('Payment recorded successfully');
  };

  const resetFilters = () => {
    setSelectedClass('');
    setSelectedSection('');
    setSelectedStatus('');
    setSearchTerm('');
    setDateRange({ from: '', to: '' });
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredFees.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredFees.length / itemsPerPage);

  if (loading && !fees.length) return <Loader fullPage />;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fee Management</h1>
          <p className={styles.subtitle}>Manage student fees and payments</p>
        </div>
        <div className={styles.headerActions}>
          <button 
            onClick={() => navigate('/fees/reports')}
            className={styles.reportBtn}
          >
            <FiPieChart /> Reports
          </button>
          <button 
            onClick={() => navigate('/fees/structure')}
            className={styles.structureBtn}
          >
            <FiDollarSign /> Fee Structure
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard} style={{ borderLeftColor: '#6366f1' }}>
          <div className={styles.statIcon} style={{ background: '#e0e7ff', color: '#6366f1' }}>
            <FiDollarSign />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Fees</span>
            <span className={styles.statValue}>{formatCurrency(stats.totalFees)}</span>
          </div>
        </div>

        <div className={styles.statCard} style={{ borderLeftColor: '#10b981' }}>
          <div className={styles.statIcon} style={{ background: '#d1fae5', color: '#10b981' }}>
            <FiCheckCircle />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Collected</span>
            <span className={styles.statValue}>{formatCurrency(stats.totalPaid)}</span>
            <span className={styles.statBadge}>{stats.paidCount} paid</span>
          </div>
        </div>

        <div className={styles.statCard} style={{ borderLeftColor: '#f59e0b' }}>
          <div className={styles.statIcon} style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FiClock />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Pending</span>
            <span className={styles.statValue}>{formatCurrency(stats.totalDue)}</span>
            <span className={styles.statBadge}>{stats.pendingCount} pending</span>
          </div>
        </div>

        <div className={styles.statCard} style={{ borderLeftColor: '#ef4444' }}>
          <div className={styles.statIcon} style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FiAlertCircle />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Overdue</span>
            <span className={styles.statValue}>{stats.overdueCount}</span>
            <span className={styles.statBadge}>students</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filtersCard}>
        <div className={styles.filtersHeader}>
          <h3><FiFilter /> Filters</h3>
          <button 
            className={styles.toggleFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide' : 'Show'} Filters
          </button>
        </div>

        {showFilters && (
          <div className={styles.filtersContent}>
            <div className={styles.filtersRow}>
              <div className={styles.filterGroup}>
                <label>Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="">All Classes</option>
                  {classes.map(cls => (
                    <option key={cls._id} value={cls._id}>
                      Class {cls.className}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Section</label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className={styles.filterSelect}
                  disabled={!selectedClass}
                >
                  <option value="">All Sections</option>
                  {sections.map(section => (
                    <option key={section._id} value={section._id}>
                      Section {section.sectionName}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="">All Status</option>
                  <option value="PAID">Paid</option>
                  <option value="PARTIAL">Partial</option>
                  <option value="PENDING">Pending</option>
                  <option value="OVERDUE">Overdue</option>
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>From Date</label>
                <input
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                  className={styles.filterInput}
                />
              </div>

              <div className={styles.filterGroup}>
                <label>To Date</label>
                <input
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                  className={styles.filterInput}
                />
              </div>
            </div>

            <div className={styles.searchRow}>
              <div className={styles.searchGroup}>
                <FiSearch className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search by student name, ID or roll number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
              <button onClick={resetFilters} className={styles.resetBtn}>
                Reset Filters
              </button>
            </div>
          </div>
        )}

        <div className={styles.statsRow}>
          <div className={styles.statItem}>
            <span className={styles.statItemLabel}>Showing:</span>
            <span className={styles.statItemValue}>
              {filteredFees.length} of {fees.length} students
            </span>
          </div>
          <div className={styles.statItem}>
            <span className={styles.statItemLabel}>Total Due:</span>
            <span className={styles.statItemValue}>{formatCurrency(stats.totalDue)}</span>
          </div>
        </div>
      </div>

      {/* Fees Table */}
      {filteredFees.length > 0 ? (
        <div className={styles.tableContainer}>
          <table className={styles.feesTable}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Class/Section</th>
                <th>Total Fees</th>
                <th>Paid</th>
                <th>Due</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map(fee => {
                const dueDays = calculateDueDays(fee.dueDate);
                return (
                  <tr key={fee._id} className={styles.tableRow}>
                    <td>
                      <div className={styles.studentInfo}>
                        <div className={styles.avatar}>
                          {fee.studentId?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.studentName}>{fee.studentId?.name}</div>
                          <div className={styles.studentId}>{fee.studentId?.studentId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className={styles.classInfo}>
                        <span>Class {fee.classId?.className}</span>
                        <span className={styles.sectionBadge}>
                          Sec {fee.sectionId?.sectionName}
                        </span>
                      </div>
                    </td>
                    <td className={styles.amount}>{formatCurrency(fee.totalFees)}</td>
                    <td className={styles.amount}>{formatCurrency(fee.paidAmount)}</td>
                    <td className={styles.amount}>{formatCurrency(fee.dueAmount)}</td>
                    <td>
                      <div className={styles.dueDate}>
                        {formatDate(fee.dueDate)}
                        {dueDays.status === 'overdue' && (
                          <span className={styles.overdueBadge}>
                            {dueDays.days} days overdue
                          </span>
                        )}
                        {dueDays.status === 'due-today' && (
                          <span className={styles.dueTodayBadge}>Due Today</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span 
                        className={styles.statusBadge}
                        style={{
                          background: getStatusBgColor(fee.status),
                          color: getStatusColor(fee.status)
                        }}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionCell}>
                        <button
                          onClick={() => handleViewDetails(fee)}
                          className={`${styles.iconBtn} ${styles.viewBtn}`}
                          title="View Details"
                        >
                          <FiEye />
                        </button>
                        {fee.dueAmount > 0 && (
                          <button
                            onClick={() => handleCollectPayment(fee)}
                            className={`${styles.iconBtn} ${styles.paymentBtn}`}
                            title="Collect Payment"
                          >
                            <FiCreditCard />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={styles.pageBtn}
              >
                Previous
              </button>
              <span className={styles.pageInfo}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={styles.pageBtn}
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <FiDollarSign size={48} />
          <h3>No Fees Found</h3>
          <p>No fee records match your search criteria</p>
          <button onClick={resetFilters} className={styles.resetBtn}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedFee && (
        <PaymentModal
          fee={selectedFee}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedFee(null);
          }}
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

export default Fees;