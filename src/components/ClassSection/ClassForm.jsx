import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import styles from './ClassForm.module.css';

const ClassForm = ({ classData, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    className: classData?.className || '',
    classNumeric: classData?.classNumeric || '',
    status: classData?.status || 'ACTIVE',
    remarks: classData?.remarks || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>{classData ? 'Edit Class' : 'Create New Class'}</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="className">Class Name *</label>
            <input
              type="text"
              id="className"
              name="className"
              value={formData.className}
              onChange={handleChange}
              placeholder="e.g., One, Two, Three..."
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="classNumeric">Class Numeric *</label>
            <input
              type="number"
              id="classNumeric"
              name="classNumeric"
              value={formData.classNumeric}
              onChange={handleChange}
              placeholder="e.g., 1, 2, 3..."
              min="1"
              max="12"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="remarks">Remarks (Optional)</label>
            <textarea
              id="remarks"
              name="remarks"
              value={formData.remarks}
              onChange={handleChange}
              placeholder="Any additional notes..."
              rows="3"
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn}>
              {classData ? 'Update Class' : 'Create Class'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassForm;