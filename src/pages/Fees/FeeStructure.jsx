import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FiDollarSign, 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiSave,
  FiX,
  FiCalendar,
  FiBookOpen,
  FiUsers
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getFeeStructures, createFeeStructure, updateFeeStructure } from '../../services/feeApi';
import { getClasses } from '../../services/classApi';
import Loader from '../../components/Common/Loader';
import { formatCurrency, generateAcademicYears } from '../../utils/feeUtils';
import styles from './FeeStructure.module.css';

const FeeStructure = () => {
  const navigate = useNavigate();
  
  // State
  const [structures, setStructures] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingStructure, setEditingStructure] = useState(null);
  const [selectedYear, setSelectedYear] = useState(generateAcademicYears()[0]);
  
  // Form State
  const [formData, setFormData] = useState({
    classId: '',
    academicYear: generateAcademicYears()[0],
    tuitionFee: 0,
    admissionFee: 0,
    examFee: 0,
    libraryFee: 0,
    sportsFee: 0,
    labFee: 0,
    transportFee: 0,
    hostelFee: 0,
    miscellaneousFee: 0,
    paymentSchedule: [],
    concessions: {
      siblingDiscount: 0,
      staffDiscount: 0,
      meritScholarship: 0
    },
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchData();
  }, [selectedYear]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [structuresData, classesData] = await Promise.all([
        getFeeStructures({ academicYear: selectedYear }),
        getClasses()
      ]);
      setStructures(structuresData);
      setClasses(classesData);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (structure) => {
    setEditingStructure(structure);
    setFormData({
      classId: structure.classId?._id || '',
      academicYear: structure.academicYear,
      tuitionFee: structure.tuitionFee || 0,
      admissionFee: structure.admissionFee || 0,
      examFee: structure.examFee || 0,
      libraryFee: structure.libraryFee || 0,
      sportsFee: structure.sportsFee || 0,
      labFee: structure.labFee || 0,
      transportFee: structure.transportFee || 0,
      hostelFee: structure.hostelFee || 0,
      miscellaneousFee: structure.miscellaneousFee || 0,
      paymentSchedule: structure.paymentSchedule || [],
      concessions: structure.concessions || {
        siblingDiscount: 0,
        staffDiscount: 0,
        meritScholarship: 0
      },
      status: structure.status || 'ACTIVE'
    });
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingStructure(null);
    setFormData({
      classId: '',
      academicYear: selectedYear,
      tuitionFee: 0,
      admissionFee: 0,
      examFee: 0,
      libraryFee: 0,
      sportsFee: 0,
      labFee: 0,
      transportFee: 0,
      hostelFee: 0,
      miscellaneousFee: 0,
      paymentSchedule: [],
      concessions: {
        siblingDiscount: 0,
        staffDiscount: 0,
        meritScholarship: 0
      },
      status: 'ACTIVE'
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: parseFloat(value) || 0
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: name.includes('Fee') ? parseFloat(value) || 0 : value
      });
    }
  };

  const calculateTotal = () => {
    return (
      (formData.tuitionFee || 0) +
      (formData.admissionFee || 0) +
      (formData.examFee || 0) +
      (formData.libraryFee || 0) +
      (formData.sportsFee || 0) +
      (formData.labFee || 0) +
      (formData.transportFee || 0) +
      (formData.hostelFee || 0) +
      (formData.miscellaneousFee || 0)
    );
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!formData.classId) {
    toast.error('Please select a class');
    return;
  }

  // Ensure all numeric fields are numbers
  const dataToSend = {
    ...formData,
    tuitionFee: Number(formData.tuitionFee) || 0,
    admissionFee: Number(formData.admissionFee) || 0,
    examFee: Number(formData.examFee) || 0,
    libraryFee: Number(formData.libraryFee) || 0,
    sportsFee: Number(formData.sportsFee) || 0,
    labFee: Number(formData.labFee) || 0,
    transportFee: Number(formData.transportFee) || 0,
    hostelFee: Number(formData.hostelFee) || 0,
    miscellaneousFee: Number(formData.miscellaneousFee) || 0,
    concessions: {
      siblingDiscount: Number(formData.concessions?.siblingDiscount) || 0,
      staffDiscount: Number(formData.concessions?.staffDiscount) || 0,
      meritScholarship: Number(formData.concessions?.meritScholarship) || 0
    }
  };

  console.log('Submitting data:', dataToSend);

  try {
    if (editingStructure) {
      await updateFeeStructure(editingStructure._id, dataToSend);
      toast.success('Fee structure updated successfully');
    } else {
      await createFeeStructure(dataToSend);
      toast.success('Fee structure created successfully');
    }
    setShowForm(false);
    fetchData();
  } catch (error) {
    console.error('Submit error:', error);
    toast.error(error.message || 'Operation failed');
  }
};

  if (loading) return <Loader fullPage />;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Fee Structure</h1>
          <p className={styles.subtitle}>Manage class-wise fee structures</p>
        </div>
        <div className={styles.headerActions}>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className={styles.yearSelect}
          >
            {generateAcademicYears().map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button onClick={handleAddNew} className={styles.addButton}>
            <FiPlus /> Add New Structure
          </button>
        </div>
      </div>

      {/* Structures Grid */}
      <div className={styles.structuresGrid}>
        {structures.length > 0 ? (
          structures.map(structure => (
            <div key={structure._id} className={styles.structureCard}>
              <div className={styles.cardHeader}>
                <div className={styles.classInfo}>
                  <FiBookOpen />
                  <h3>Class {structure.classId?.className}</h3>
                </div>
                <span className={`${styles.status} ${styles[structure.status?.toLowerCase()]}`}>
                  {structure.status}
                </span>
              </div>

              <div className={styles.feeBreakdown}>
                <div className={styles.feeItem}>
                  <span>Tuition Fee</span>
                  <span>{formatCurrency(structure.tuitionFee || 0)}</span>
                </div>
                <div className={styles.feeItem}>
                  <span>Admission Fee</span>
                  <span>{formatCurrency(structure.admissionFee || 0)}</span>
                </div>
                <div className={styles.feeItem}>
                  <span>Exam Fee</span>
                  <span>{formatCurrency(structure.examFee || 0)}</span>
                </div>
                <div className={styles.feeItem}>
                  <span>Library Fee</span>
                  <span>{formatCurrency(structure.libraryFee || 0)}</span>
                </div>
                <div className={styles.feeItem}>
                  <span>Sports Fee</span>
                  <span>{formatCurrency(structure.sportsFee || 0)}</span>
                </div>
                <div className={styles.feeItem}>
                  <span>Lab Fee</span>
                  <span>{formatCurrency(structure.labFee || 0)}</span>
                </div>
                {structure.transportFee > 0 && (
                  <div className={styles.feeItem}>
                    <span>Transport Fee</span>
                    <span>{formatCurrency(structure.transportFee)}</span>
                  </div>
                )}
                {structure.hostelFee > 0 && (
                  <div className={styles.feeItem}>
                    <span>Hostel Fee</span>
                    <span>{formatCurrency(structure.hostelFee)}</span>
                  </div>
                )}
              </div>

              <div className={styles.totalSection}>
                <span>Total Fee</span>
                <span className={styles.totalAmount}>
                  {formatCurrency(structure.totalFee || calculateTotal())}
                </span>
              </div>

              {structure.concessions && (
                <div className={styles.concessions}>
                  <h4>Concessions</h4>
                  <div className={styles.concessionItem}>
                    <span>Sibling Discount</span>
                    <span>{structure.concessions.siblingDiscount || 0}%</span>
                  </div>
                  <div className={styles.concessionItem}>
                    <span>Staff Discount</span>
                    <span>{structure.concessions.staffDiscount || 0}%</span>
                  </div>
                  <div className={styles.concessionItem}>
                    <span>Merit Scholarship</span>
                    <span>{structure.concessions.meritScholarship || 0}%</span>
                  </div>
                </div>
              )}

              <div className={styles.cardActions}>
                <button 
                  onClick={() => handleEdit(structure)}
                  className={styles.editBtn}
                >
                  <FiEdit2 /> Edit
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className={styles.emptyState}>
            <FiDollarSign size={48} />
            <h3>No Fee Structures Found</h3>
            <p>Create a fee structure for the academic year {selectedYear}</p>
            <button onClick={handleAddNew} className={styles.emptyStateBtn}>
              <FiPlus /> Add Fee Structure
            </button>
          </div>
        )}
      </div>

      {/* Fee Structure Form Modal */}
      {showForm && (
        <div className={styles.modalOverlay} onClick={() => setShowForm(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>{editingStructure ? 'Edit' : 'Create'} Fee Structure</h2>
              <button onClick={() => setShowForm(false)} className={styles.closeBtn}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Class *</label>
                  <select
                    name="classId"
                    value={formData.classId}
                    onChange={handleChange}
                    required
                    disabled={editingStructure}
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
                  <label>Academic Year</label>
                  <select
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                  >
                    {generateAcademicYears().map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>

              <h3 className={styles.sectionTitle}>Fee Components</h3>
              
              <div className={styles.feeComponents}>
                <div className={styles.formGroup}>
                  <label>Tuition Fee</label>
                  <input
                    type="number"
                    name="tuitionFee"
                    value={formData.tuitionFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Admission Fee</label>
                  <input
                    type="number"
                    name="admissionFee"
                    value={formData.admissionFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Exam Fee</label>
                  <input
                    type="number"
                    name="examFee"
                    value={formData.examFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Library Fee</label>
                  <input
                    type="number"
                    name="libraryFee"
                    value={formData.libraryFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Sports Fee</label>
                  <input
                    type="number"
                    name="sportsFee"
                    value={formData.sportsFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Lab Fee</label>
                  <input
                    type="number"
                    name="labFee"
                    value={formData.labFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Transport Fee</label>
                  <input
                    type="number"
                    name="transportFee"
                    value={formData.transportFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Hostel Fee</label>
                  <input
                    type="number"
                    name="hostelFee"
                    value={formData.hostelFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Miscellaneous</label>
                  <input
                    type="number"
                    name="miscellaneousFee"
                    value={formData.miscellaneousFee}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
              </div>

              <div className={styles.totalPreview}>
                <span>Total Fee:</span>
                <span className={styles.totalAmount}>{formatCurrency(calculateTotal())}</span>
              </div>

              <h3 className={styles.sectionTitle}>Concessions (%)</h3>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Sibling Discount</label>
                  <input
                    type="number"
                    name="concessions.siblingDiscount"
                    value={formData.concessions.siblingDiscount}
                    onChange={handleChange}
                    min="0"
                    max="100"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Staff Discount</label>
                  <input
                    type="number"
                    name="concessions.staffDiscount"
                    value={formData.concessions.staffDiscount}
                    onChange={handleChange}
                    min="0"
                    max="100"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Merit Scholarship</label>
                  <input
                    type="number"
                    name="concessions.meritScholarship"
                    value={formData.concessions.meritScholarship}
                    onChange={handleChange}
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div className={styles.formActions}>
                <button type="button" onClick={() => setShowForm(false)} className={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  <FiSave /> {editingStructure ? 'Update' : 'Create'} Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeeStructure;