import { useState, useEffect } from 'react';
import { FiPlus, FiCheck, FiX, FiEye } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getAdmissions, approveAdmission } from '../../services/admissionApi';
import { getClasses } from '../../services/classApi';
import AdmissionForm from '../../components/Admissions/AdmissionForm';
import AdmissionCard from '../../components/Admissions/AdmissionCard';
import Loader from '../../components/Common/Loader';
import styles from './Admissions.module.css';

const Admissions = () => {
  const [admissions, setAdmissions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
  const [selectedClass, setSelectedClass] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [admissionsData, classesData] = await Promise.all([
        getAdmissions(),
        getClasses()
      ]);
      setAdmissions(admissionsData);
      setClasses(classesData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  console.log(admissions);

  const handleApprove = async (id) => {
    try {
      await approveAdmission(id);
      toast.success('Admission approved successfully');
      fetchData(); // Refresh data
    } catch (error) {
      toast.error(error.message || 'Failed to approve admission');
    }
  };

  const filteredAdmissions = admissions.filter(admission => {
    if (filter !== 'ALL' && admission.status !== filter) return false;
    if (selectedClass && admission.classId?._id !== selectedClass) return false;
    return true;
  });

  const stats = {
    total: admissions.length,
    pending: admissions.filter(a => a.status === 'PENDING').length,
    approved: admissions.filter(a => a.status === 'APPROVED').length,
    rejected: admissions.filter(a => a.status === 'REJECTED').length,
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Admission Management system</h1>
          <p className={styles.subtitle}>Manage student admissions and approvals</p>
        </div>
        <button onClick={() => setShowForm(true)} className={styles.addButton}>
          <FiPlus /> New Admission
        </button>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total Applications</span>
          <span className={styles.statValue}>{stats.total}</span>
        </div>
        <div className={`${styles.statCard} ${styles.pending}`}>
          <span className={styles.statLabel}>Pending</span>
          <span className={styles.statValue}>{stats.pending}</span>
        </div>
        <div className={`${styles.statCard} ${styles.approved}`}>
          <span className={styles.statLabel}>Approved</span>
          <span className={styles.statValue}>{stats.approved}</span>
        </div>
        <div className={`${styles.statCard} ${styles.rejected}`}>
          <span className={styles.statLabel}>Rejected</span>
          <span className={styles.statValue}>{stats.rejected}</span>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterTabs}>
          <button
            className={`${styles.filterTab} ${filter === 'ALL' ? styles.active : ''}`}
            onClick={() => setFilter('ALL')}
          >
            All
          </button>
          <button
            className={`${styles.filterTab} ${filter === 'PENDING' ? styles.active : ''}`}
            onClick={() => setFilter('PENDING')}
          >
            Pending
          </button>
          <button
            className={`${styles.filterTab} ${filter === 'APPROVED' ? styles.active : ''}`}
            onClick={() => setFilter('APPROVED')}
          >
            Approved
          </button>
          <button
            className={`${styles.filterTab} ${filter === 'REJECTED' ? styles.active : ''}`}
            onClick={() => setFilter('REJECTED')}
          >
            Rejected
          </button>
        </div>

        <select
          className={styles.classFilter}
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
        >
          <option value="">All Classes</option>
          {classes.map(cls => (
            <option key={cls._id} value={cls._id}>
              Class {cls.className}
            </option>
          ))}
        </select>
      </div>

      {/* Admissions List */}
      <div className={styles.admissionsList}>
        {filteredAdmissions.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No admissions found</p>
          </div>
        ) : (
          filteredAdmissions.map(admission => (
            <AdmissionCard
              key={admission._id}
              admission={admission}
              onApprove={handleApprove}
              onRefresh={fetchData}
            />
          ))
        )}
      </div>

      {showForm && (
        <AdmissionForm
          classes={classes}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default Admissions;