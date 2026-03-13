import { useState } from 'react';
import { FiCheck, FiX, FiEye, FiCalendar, FiUser, FiPhone, FiMapPin } from 'react-icons/fi';
import { formatDate } from '../../utils/formatters';
import styles from './AdmissionCard.module.css';

const AdmissionCard = ({ admission, onApprove, onRefresh }) => {
  const [expanded, setExpanded] = useState(false);
  const [approving, setApproving] = useState(false);

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return styles.pending;
      case 'APPROVED': return styles.approved;
      case 'REJECTED': return styles.rejected;
      default: return '';
    }
  };

  const handleApprove = async () => {
    if (window.confirm('Are you sure you want to approve this admission?')) {
      setApproving(true);
      await onApprove(admission._id);
      setApproving(false);
    }
  };

  return (
    <div className={`${styles.card} ${expanded ? styles.expanded : ''}`}>
      <div className={styles.cardHeader} onClick={() => setExpanded(!expanded)}>
        <div className={styles.studentInfo}>
          <h3>{admission.name}</h3>
          <span className={styles.admissionNo}>#{admission.admissionNo}</span>
        </div>
        
        <div className={styles.classInfo}>
          <span>Class {admission.classId?.className}</span>
          <span>- Section {admission.sectionId?.sectionName}</span>
        </div>

        <div className={styles.statusWrapper}>
          <span className={`${styles.status} ${getStatusColor(admission.status)}`}>
            {admission.status}
          </span>
        </div>

        <div className={styles.cardActions}>
          {admission.status === 'PENDING' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleApprove();
              }}
              className={`${styles.actionBtn} ${styles.approveBtn}`}
              disabled={approving}
              title="Approve Admission"
            >
              <FiCheck />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className={`${styles.actionBtn} ${styles.expandBtn}`}
          >
            <FiEye />
          </button>
        </div>
      </div>

      {expanded && (
        <div className={styles.cardDetails}>
          <div className={styles.detailsGrid}>
            <div className={styles.detailSection}>
              <h4>Personal Information</h4>
              <div className={styles.detailItem}>
                <FiUser />
                <div>
                  <span className={styles.label}>Father's Name</span>
                  <span className={styles.value}>{admission.fatherName}</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <FiUser />
                <div>
                  <span className={styles.label}>Mother's Name</span>
                  <span className={styles.value}>{admission.motherName}</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <FiCalendar />
                <div>
                  <span className={styles.label}>Date of Birth</span>
                  <span className={styles.value}>{formatDate(admission.dob)}</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.gender}>
                  Gender: {admission.gender}
                </span>
              </div>
            </div>

            <div className={styles.detailSection}>
              <h4>Contact Information</h4>
              <div className={styles.detailItem}>
                <FiPhone />
                <div>
                  <span className={styles.label}>Phone</span>
                  <span className={styles.value}>{admission.phone}</span>
                </div>
              </div>
              <div className={styles.detailItem}>
                <FiMapPin />
                <div>
                  <span className={styles.label}>Address</span>
                  <span className={styles.value}>{admission.address}</span>
                </div>
              </div>
            </div>

            <div className={styles.detailSection}>
              <h4>Application Info</h4>
              <div className={styles.detailItem}>
                <span className={styles.label}>Applied On:</span>
                <span className={styles.value}>{formatDate(admission.createdAt)}</span>
              </div>
              {admission.approvedBy && (
                <div className={styles.detailItem}>
                  <span className={styles.label}>Approved By:</span>
                  <span className={styles.value}>{admission.approvedBy?.name}</span>
                </div>
              )}
              {admission.approvedAt && (
                <div className={styles.detailItem}>
                  <span className={styles.label}>Approved On:</span>
                  <span className={styles.value}>{formatDate(admission.approvedAt)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdmissionCard; 