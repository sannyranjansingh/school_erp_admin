import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import styles from './SectionForm.module.css';

const SectionForm = ({ sectionData, classId, className, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    classId: classId,
    sectionName: sectionData?.sectionName || '',
    capacity: sectionData?.capacity || 40,
    status: sectionData?.status || 'ACTIVE',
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
          <h2>{sectionData ? 'Edit Section' : 'Create New Section'}</h2>
          <p className={styles.classInfo}>Class: {className}</p>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="sectionName">Section Name *</label>
            <input
              type="text"
              id="sectionName"
              name="sectionName"
              value={formData.sectionName}
              onChange={handleChange}
              placeholder="e.g., A, B, C..."
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="capacity">Capacity *</label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity}
              onChange={handleChange}
              placeholder="Max students"
              min="1"
              max="100"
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

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn}>
              {sectionData ? 'Update Section' : 'Create Section'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SectionForm;