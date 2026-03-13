import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getClasses, createClass, updateClass } from '../../services/classApi';
import { getSectionsByClass, createSection, updateSection } from '../../services/classApi';
import ClassForm from '../../components/ClassSection/ClassForm';
import SectionForm from '../../components/ClassSection/SectionForm';
import Loader from '../../components/Common/Loader';
import styles from './ClassSection.module.css';

const ClassSection = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedClass, setExpandedClass] = useState(null);
  const [sections, setSections] = useState({});
  const [showClassModal, setShowClassModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  const [sectionLoading, setSectionLoading] = useState({});

  useEffect(() => {
    fetchClasses();
  }, []);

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
    if (sections[classId]) return; // Already loaded
    
    try {
      setSectionLoading(prev => ({ ...prev, [classId]: true }));
      const data = await getSectionsByClass(classId);
      setSections(prev => ({ ...prev, [classId]: data }));
    } catch (error) {
      toast.error('Failed to fetch sections');
    } finally {
      setSectionLoading(prev => ({ ...prev, [classId]: false }));
    }
  };

  const handleClassClick = (classItem) => {
    if (expandedClass === classItem._id) {
      setExpandedClass(null);
    } else {
      setExpandedClass(classItem._id);
      fetchSections(classItem._id);
    }
  };

  const handleCreateClass = () => {
    setSelectedClass(null);
    setShowClassModal(true);
  };

  const handleEditClass = (classItem, e) => {
    e.stopPropagation();
    setSelectedClass(classItem);
    setShowClassModal(true);
  };

  const handleCreateSection = (classItem, e) => {
    e.stopPropagation();
    setSelectedClass(classItem);
    setSelectedSection(null);
    setShowSectionModal(true);
  };

  const handleEditSection = (section, e) => {
    e.stopPropagation();
    setSelectedSection(section);
    setSelectedClass(classes.find(c => c._id === section.classId));
    setShowSectionModal(true);
  };

  const handleClassSubmit = async (formData) => {
    try {
      if (selectedClass) {
        await updateClass(selectedClass._id, formData);
        toast.success('Class updated successfully');
      } else {
        await createClass(formData);
        toast.success('Class created successfully');
      }
      fetchClasses();
      setShowClassModal(false);
    } catch (error) {
      toast.error(error.message || 'Operation failed');
    }
  };

  const handleSectionSubmit = async (formData) => {
    try {
      if (selectedSection) {
        await updateSection(selectedSection._id, formData);
        toast.success('Section updated successfully');
      } else {
        await createSection(formData);
        toast.success('Section created successfully');
      }
      // Refresh sections for this class
      const data = await getSectionsByClass(formData.classId);
      setSections(prev => ({ ...prev, [formData.classId]: data }));
      setShowSectionModal(false);
    } catch (error) {
      toast.error(error.message || 'Operation failed');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Class & Section Management</h1>
        <button onClick={handleCreateClass} className={styles.addButton}>
          <FiPlus /> Add New Class
        </button>
      </div>

      <div className={styles.classList}>
        {classes.map((cls) => (
          <div key={cls._id} className={styles.classCard}>
            <div 
              className={styles.classHeader}
              onClick={() => handleClassClick(cls)}
            >
              <div className={styles.classInfo}>
                <h3>Class {cls.className}</h3>
                <span className={styles.classNumeric}>Grade {cls.classNumeric}</span>
                <span className={`${styles.status} ${styles[cls.status?.toLowerCase()]}`}>
                  {cls.status || 'ACTIVE'}
                </span>
              </div>
              <div className={styles.classActions}>
                <button 
                  onClick={(e) => handleEditClass(cls, e)}
                  className={styles.actionBtn}
                  title="Edit Class"
                >
                  <FiEdit2 />
                </button>
                <button 
                  onClick={(e) => handleCreateSection(cls, e)}
                  className={styles.actionBtn}
                  title="Add Section"
                >
                  <FiPlus />
                </button>
                <span className={styles.expandIcon}>
                  {expandedClass === cls._id ? <FiChevronUp /> : <FiChevronDown />}
                </span>
              </div>
            </div>

            {expandedClass === cls._id && (
              <div className={styles.sectionList}>
                {sectionLoading[cls._id] ? (
                  <div className={styles.sectionLoading}>Loading sections...</div>
                ) : sections[cls._id]?.length > 0 ? (
                  sections[cls._id].map((section) => (
                    <div key={section._id} className={styles.sectionItem}>
                      <div className={styles.sectionInfo}>
                        <span className={styles.sectionName}>Section {section.sectionName}</span>
                        <span className={styles.capacity}>Capacity: {section.capacity}</span>
                        <span className={`${styles.status} ${styles[section.status?.toLowerCase()]}`}>
                          {section.status || 'ACTIVE'}
                        </span>
                      </div>
                      <button 
                        onClick={(e) => handleEditSection(section, e)}
                        className={styles.editSectionBtn}
                        title="Edit Section"
                      >
                        <FiEdit2 />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className={styles.noSections}>No sections found</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {showClassModal && (
        <ClassForm
          classData={selectedClass}
          onSubmit={handleClassSubmit}
          onClose={() => setShowClassModal(false)}
        />
      )}

      {showSectionModal && selectedClass && (
        <SectionForm
          sectionData={selectedSection}
          classId={selectedClass._id}
          className={selectedClass.className}
          onSubmit={handleSectionSubmit}
          onClose={() => setShowSectionModal(false)}
        />
      )}
    </div>
  );
};

export default ClassSection;