import { FiX, FiUser, FiCalendar, FiPhone, FiMapPin, FiBookOpen, FiHash } from 'react-icons/fi';
import { formatDate } from '../../utils/formatters';
import styles from './StudentDetailsModal.module.css';

const StudentDetailsModal = ({ student, onClose }) => {
  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Student Details</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <div className={styles.modalContent}>
          {/* Student Avatar */}
          <div className={styles.avatarSection}>
            <div className={styles.largeAvatar}>
              {student.name.charAt(0).toUpperCase()}
            </div>
            <h3>{student.name}</h3>
            <span className={styles.studentIdBadge}>{student.studentId}</span>
          </div>

          {/* Details Grid */}
          <div className={styles.detailsGrid}>
            {/* Personal Information */}
            <div className={styles.detailCard}>
              <h4>
                <FiUser /> Personal Information
              </h4>
              <div className={styles.detailRow}>
                <span className={styles.label}>Roll Number:</span>
                <span className={styles.value}>#{student.rollNo}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Father's Name:</span>
                <span className={styles.value}>{student.fatherName || '-'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Mother's Name:</span>
                <span className={styles.value}>{student.motherName || '-'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Gender:</span>
                <span className={`${styles.genderBadge} ${styles[student.gender?.toLowerCase()]}`}>
                  {student.gender}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Date of Birth:</span>
                <span className={styles.value}>
                  <FiCalendar /> {formatDate(student.dob)}
                </span>
              </div>
            </div>

            {/* Contact Information */}
            <div className={styles.detailCard}>
              <h4>
                <FiPhone /> Contact Information
              </h4>
              <div className={styles.detailRow}>
                <span className={styles.label}>Phone:</span>
                <span className={styles.value}>{student.phone || '-'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Address:</span>
                <span className={styles.value}>
                  <FiMapPin /> {student.address || '-'}
                </span>
              </div>
            </div>

            {/* Academic Information */}
            <div className={styles.detailCard}>
              <h4>
                <FiBookOpen /> Academic Information
              </h4>
              <div className={styles.detailRow}>
                <span className={styles.label}>Class:</span>
                <span className={styles.value}>
                  Class {student.classId?.className}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Section:</span>
                <span className={styles.value}>
                  Section {student.sectionId?.sectionName}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Admission No:</span>
                <span className={styles.value}>
                  <FiHash /> {student.admissionId?.admissionNo || 'N/A'}
                </span>
              </div>
            </div>

            {/* Additional Information */}
            <div className={styles.detailCard}>
              <h4>Additional Information</h4>
              <div className={styles.detailRow}>
                <span className={styles.label}>Created At:</span>
                <span className={styles.value}>{formatDate(student.createdAt)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.label}>Last Updated:</span>
                <span className={styles.value}>{formatDate(student.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button onClick={onClose} className={styles.closeButton}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsModal;