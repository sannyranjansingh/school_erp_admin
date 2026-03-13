import { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { createAdmission } from '../../services/admissionApi';
import { getSectionsByClass } from '../../services/classApi';
import styles from './AdmissionForm.module.css';

const AdmissionForm = ({ classes, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    motherName: '',
    dob: '',
    gender: '',
    phone: '',
    address: '',
    classId: '',
    sectionId: '',
  });

  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (formData.classId) {
      fetchSections(formData.classId);
    }
  }, [formData.classId]);

  const fetchSections = async (classId) => {
    try {
      setLoading(true);
      const data = await getSectionsByClass(classId);
      setSections(data);
    } catch (error) {
      toast.error('Failed to fetch sections');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset section when class changes
    if (name === 'classId') {
      setFormData(prev => ({ ...prev, sectionId: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.classId || !formData.sectionId) {
      toast.error('Please select class and section');
      return;
    }

    try {
      setSubmitting(true);
      await createAdmission(formData);
      toast.success('Admission application submitted successfully');
      onSuccess();
    } catch (error) {
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>New Admission Application</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formSection}>
            <h3>Personal Information</h3>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter student's full name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Gender *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>
            </div>
          </div>

          <div className={styles.formSection}>
            <h3>Parent Information</h3>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Father's Name *</label>
                <input
                  type="text"
                  name="fatherName"
                  value={formData.fatherName}
                  onChange={handleChange}
                  placeholder="Enter father's name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Mother's Name *</label>
                <input
                  type="text"
                  name="motherName"
                  value={formData.motherName}
                  onChange={handleChange}
                  placeholder="Enter mother's name"
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Address *</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter complete address"
                rows="3"
                required
              />
            </div>
          </div>

          <div className={styles.formSection}>
            <h3>Academic Information</h3>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Select Class *</label>
                <select
                  name="classId"
                  value={formData.classId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose Class</option>
                  {classes.map(cls => (
                    <option key={cls._id} value={cls._id}>
                      Class {cls.className}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Select Section *</label>
                <select
                  name="sectionId"
                  value={formData.sectionId}
                  onChange={handleChange}
                  disabled={!formData.classId || loading}
                  required
                >
                  <option value="">
                    {loading ? 'Loading...' : 'Choose Section'}
                  </option>
                  {sections.map(section => (
                    <option key={section._id} value={section._id}>
                      Section {section.sectionName} (Capacity: {section.capacity})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.cancelBtn}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdmissionForm;