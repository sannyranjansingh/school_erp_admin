import { useState, useEffect } from 'react';
import { 
  FiPieChart, 
  FiBarChart2, 
  FiDownload,
  FiCalendar,
  FiDollarSign,
  FiUsers,
  FiTrendingUp,
  FiAlertCircle
} from 'react-icons/fi';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  ResponsiveContainer 
} from 'recharts';
import toast from 'react-hot-toast';
import { getFeeReport, getDueFeesReport } from '../../services/feeApi';
import { getClasses } from '../../services/classApi';
import Loader from '../../components/Common/Loader';
import { formatCurrency, formatDate } from '../../utils/feeUtils';
import styles from './FeeReports.module.css';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const FeeReports = () => {
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [dueFeesData, setDueFeesData] = useState(null);
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });
  const [selectedClass, setSelectedClass] = useState('');
  const [activeTab, setActiveTab] = useState('collection');

  useEffect(() => {
    fetchData();
  }, [dateRange, selectedClass]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [classesData, report, dueFees] = await Promise.all([
        getClasses(),
        getFeeReport({ 
          fromDate: dateRange.from, 
          toDate: dateRange.to,
          classId: selectedClass 
        }),
        getDueFeesReport({ classId: selectedClass })
      ]);
      
      setClasses(classesData);
      setReportData(report);
      setDueFeesData(dueFees);
    } catch (error) {
      toast.error('Failed to fetch report data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Prepare CSV data
    let csvContent = "Report Type,Value,Amount\n";
    
    if (activeTab === 'collection') {
      reportData?.classWiseCollection?.forEach(item => {
        csvContent += `Class ${item._id},${item.count} transactions,${item.totalAmount}\n`;
      });
    } else {
      dueFeesData?.dueFees?.forEach(item => {
        csvContent += `${item.studentId?.name},${item.status},${item.dueAmount}\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fee_report_${dateRange.from}_to_${dateRange.to}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fee Reports</h1>
          <p className={styles.subtitle}>Analytics and insights for fee collection</p>
        </div>
        <button onClick={handleExport} className={styles.exportBtn}>
          <FiDownload /> Export Report
        </button>
      </div>

      {/* Filters */}
      <div className={styles.filtersCard}>
        <div className={styles.filtersRow}>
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
        </div>
      </div>

      {/* Summary Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#e0e7ff', color: '#6366f1' }}>
            <FiDollarSign />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Collection</span>
            <span className={styles.statValue}>
              {formatCurrency(reportData?.totalCollection || 0)}
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#d1fae5', color: '#10b981' }}>
            <FiTrendingUp />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Transactions</span>
            <span className={styles.statValue}>
              {reportData?.totalTransactions || 0}
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FiAlertCircle />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Due</span>
            <span className={styles.statValue}>
              {formatCurrency(dueFeesData?.summary?.totalDue || 0)}
            </span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FiUsers />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Due Students</span>
            <span className={styles.statValue}>
              {dueFeesData?.summary?.totalStudents || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'collection' ? styles.active : ''}`}
          onClick={() => setActiveTab('collection')}
        >
          <FiBarChart2 /> Collection Report
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'due' ? styles.active : ''}`}
          onClick={() => setActiveTab('due')}
        >
          <FiPieChart /> Due Fees Report
        </button>
      </div>

      {/* Collection Report Tab */}
      {activeTab === 'collection' && reportData && (
        <div className={styles.reportContent}>
          {/* Class-wise Collection Chart */}
          <div className={styles.chartCard}>
            <h3>Class-wise Collection</h3>
            <div className={styles.chartContainer}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={reportData.classWiseCollection || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => formatCurrency(value)}
                    labelFormatter={(label) => `Class ${label}`}
                  />
                  <Legend />
                  <Bar dataKey="totalAmount" fill="#6366f1" name="Collection" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Payment Mode Distribution */}
          <div className={styles.chartCard}>
            <h3>Payment Mode Distribution</h3>
            <div className={styles.chartContainer}>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reportData.modeWiseCollection || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="totalAmount"
                  >
                    {(reportData.modeWiseCollection || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Daily Collection Trend */}
          <div className={styles.chartCard}>
            <h3>Daily Collection Trend</h3>
            <div className={styles.chartContainer}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportData.dailyCollection || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="totalAmount" stroke="#6366f1" name="Collection" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Collection Table */}
          <div className={styles.tableCard}>
            <h3>Collection Details</h3>
            <div className={styles.tableContainer}>
              <table className={styles.reportTable}>
                <thead>
                  <tr>
                    <th>Class</th>
                    <th>Transactions</th>
                    <th>Total Amount</th>
                    <th>Average</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.classWiseCollection?.map(item => (
                    <tr key={item._id}>
                      <td>Class {item._id}</td>
                      <td>{item.count}</td>
                      <td>{formatCurrency(item.totalAmount)}</td>
                      <td>{formatCurrency(item.totalAmount / item.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Due Fees Report Tab */}
      {activeTab === 'due' && dueFeesData && (
        <div className={styles.reportContent}>
          {/* Due Summary Cards */}
          <div className={styles.dueSummary}>
            <div className={styles.dueCard} style={{ background: '#fef3c7' }}>
              <span className={styles.dueLabel}>Pending</span>
              <span className={styles.dueValue}>{dueFeesData.summary?.pendingCount || 0}</span>
              <span className={styles.dueAmount}>{formatCurrency(dueFeesData.summary?.pendingAmount || 0)}</span>
            </div>
            <div className={styles.dueCard} style={{ background: '#fee2e2' }}>
              <span className={styles.dueLabel}>Overdue</span>
              <span className={styles.dueValue}>{dueFeesData.summary?.overdueCount || 0}</span>
              <span className={styles.dueAmount}>{formatCurrency(dueFeesData.summary?.overdueAmount || 0)}</span>
            </div>
            <div className={styles.dueCard} style={{ background: '#e0e7ff' }}>
              <span className={styles.dueLabel}>Partial</span>
              <span className={styles.dueValue}>{dueFeesData.summary?.partialCount || 0}</span>
              <span className={styles.dueAmount}>{formatCurrency(dueFeesData.summary?.partialAmount || 0)}</span>
            </div>
          </div>

          {/* Due Fees Table */}
          <div className={styles.tableCard}>
            <h3>Students with Due Fees</h3>
            <div className={styles.tableContainer}>
              <table className={styles.reportTable}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Class/Section</th>
                    <th>Total Fees</th>
                    <th>Paid</th>
                    <th>Due</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dueFeesData.dueFees?.map(item => (
                    <tr key={item._id}>
                      <td>
                        <div className={styles.studentInfo}>
                          <span className={styles.studentName}>{item.studentId?.name}</span>
                          <span className={styles.studentId}>{item.studentId?.studentId}</span>
                        </div>
                      </td>
                      <td>Class {item.classId?.className} - {item.sectionId?.sectionName}</td>
                      <td>{formatCurrency(item.totalFees)}</td>
                      <td>{formatCurrency(item.paidAmount)}</td>
                      <td className={styles.dueAmount}>{formatCurrency(item.dueAmount)}</td>
                      <td>{formatDate(item.dueDate)}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles[item.status?.toLowerCase()]}`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeeReports;