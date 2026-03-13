import { useState, useEffect } from 'react';
import { FiX, FiSave, FiUser, FiPhone, FiMapPin, FiCalendar, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { updateStudent, transferStudent } from '../../services/studentApi';
import { getClasses, getSectionsByClass } from '../../services/classApi';
import styles from './EditStudentModal.module.css';

const EditStudentModal = ({ student, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [showTransferWarning, setShowTransferWarning] = useState(false);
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
    rollNo: '',
    studentId: ''
  });

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        fatherName: student.fatherName || '',
        motherName: student.motherName || '',
        dob: student.dob ? student.dob.split('T')[0] : '',
        gender: student.gender || '',
        phone: student.phone || '',
        address: student.address || '',
        classId: student.classId?._id || '',
        sectionId: student.sectionId?._id || '',
        rollNo: student.rollNo || '',
        studentId: student.studentId || ''
      });
    }
  }, [student]);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (formData.classId) {
      fetchSections(formData.classId);
    }
  }, [formData.classId]);

  // Check if class/section changed
  useEffect(() => {
    if (student) {
      const classChanged = formData.classId !== student.classId?._id;
      const sectionChanged = formData.sectionId !== student.sectionId?._id;
      setShowTransferWarning(classChanged || sectionChanged);
    }
  }, [formData.classId, formData.sectionId, student]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const data = await getClasses();
      setClasses(data);
    } catch (error) {
      toast.error('Failed to fetch classes');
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      
      // Check if class or section changed
      const classChanged = formData.classId !== student.classId?._id;
      const sectionChanged = formData.sectionId !== student.sectionId?._id;
      
      // Prepare update data (without classId and sectionId)
      const updateData = {
        name: formData.name,
        fatherName: formData.fatherName,
        motherName: formData.motherName,
        dob: formData.dob,
        gender: formData.gender,
        phone: formData.phone,
        address: formData.address
      };
      
      if (classChanged || sectionChanged) {
        // Confirm transfer
        if (!window.confirm('Changing class/section will generate a new roll number. Continue?')) {
          setSubmitting(false);
          return;
        }
        
        // First transfer student (this will update class, section and roll number)
        await transferStudent(student._id, formData.classId, formData.sectionId);
        
        // Then update other details
        await updateStudent(student._id, updateData);
        
        toast.success('Student transferred and updated successfully');
      } else {
        // Only update other fields (without classId and sectionId)
        await updateStudent(student._id, updateData);
        toast.success('Student updated successfully');
      }
      
      onSuccess();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.message || 'Failed to update student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Edit Student</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            <FiX />
          </button>
        </div>

        <div className={styles.modalContent}>
          {showTransferWarning && (
            <div className={styles.warningBanner}>
              <FiAlertCircle />
              <span>Changing class/section will generate a new roll number</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Student ID and Roll No (Read Only) */}
            <div className={styles.infoRow}>
              <div className={styles.infoBox}>
                <span className={styles.infoLabel}>Student ID</span>
                <span className={styles.infoValue}>{formData.studentId}</span>
              </div>
              <div className={styles.infoBox}>
                <span className={styles.infoLabel}>Current Roll Number</span>
                <span className={styles.infoValue}>#{formData.rollNo}</span>
              </div>
            </div>

            {/* Personal Information */}
            <div className={styles.formSection}>
              <h3><FiUser /> Personal Information</h3>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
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
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </div>

            {/* Parent Information */}
            <div className={styles.formSection}>
              <h3><FiUser /> Parent Information</h3>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Father's Name</label>
                  <input
                    type="text"
                    name="fatherName"
                    value={formData.fatherName}
                    onChange={handleChange}
                    placeholder="Enter father's name"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Mother's Name</label>
                  <input
                    type="text"
                    name="motherName"
                    value={formData.motherName}
                    onChange={handleChange}
                    placeholder="Enter mother's name"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  rows="3"
                />
              </div>
            </div>

            {/* Academic Information */}
            <div className={styles.formSection}>
              <h3><FiCalendar /> Academic Information</h3>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Class *</label>
                  <select
                    name="classId"
                    value={formData.classId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Class</option>
                    {classes.map(cls => (
                      <option key={cls._id} value={cls._id}>
                        Class {cls.className}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Section *</label>
                  <select
                    name="sectionId"
                    value={formData.sectionId}
                    onChange={handleChange}
                    required
                    disabled={!formData.classId}
                  >
                    <option value="">Select Section</option>
                    {sections.map(section => (
                      <option key={section._id} value={section._id}>
                        Section {section.sectionName} (Capacity: {section.capacity})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className={styles.formActions}>
              <button 
                type="button" 
                onClick={onClose}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className={styles.submitBtn}
                disabled={submitting}
              >
                <FiSave /> {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditStudentModal;