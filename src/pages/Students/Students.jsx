import { useState, useEffect } from 'react';
import { 
  FiUsers, 
  FiSearch, 
  FiDownload, 
  FiPrinter,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiUserCheck,
  FiUserPlus
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getStudentsByClass, getStudentStats, deleteStudent } from '../../services/studentApi';
import { getClasses, getSectionsByClass } from '../../services/classApi';
import Loader from '../../components/Common/Loader';
import StudentDetailsModal from '../../components/Students/StudentDetailsModal';
import EditStudentModal from '../../components/Students/EditStudentModal'; // Import Edit Modal
import styles from './Students.module.css';

const Students = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalClasses: 0,
    totalSections: 0,
    boysCount: 0,
    girlsCount: 0
  });

  // Filters
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');

  // UI States
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false); // Edit modal state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchSections(selectedClass);
      fetchStudents();
    } else {
      setStudents([]);
      setFilteredStudents([]);
    }
  }, [selectedClass]);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    }
  }, [selectedSection]);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, genderFilter, students]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [classesData, statsData] = await Promise.all([
        getClasses(),
        getStudentStats()
      ]);
      setClasses(classesData);
      setStats(statsData);
    } catch (error) {
      toast.error('Failed to fetch initial data');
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

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await getStudentsByClass(selectedClass, selectedSection || null);
      setStudents(data);
      setFilteredStudents(data);
    } catch (error) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.rollNo.toString().includes(searchTerm)
      );
    }

    // Apply gender filter
    if (genderFilter !== 'ALL') {
      filtered = filtered.filter(student => student.gender === genderFilter);
    }

    setFilteredStudents(filtered);
    setCurrentPage(1);
  };

  const handleDelete = async (student) => {
    if (window.confirm(`Are you sure you want to delete ${student.name}?`)) {
      try {
        await deleteStudent(student._id);
        toast.success('Student deleted successfully');
        fetchStudents();
      } catch (error) {
        toast.error('Failed to delete student');
      }
    }
  };

  const handleViewDetails = (student) => {
    setSelectedStudent(student);
    setShowDetailsModal(true);
  };

  // Updated handleEdit function - opens modal instead of navigation
  const handleEdit = (student) => {
    setSelectedStudent(student);
    setShowEditModal(true);
  };

  // Handle successful edit
  const handleEditSuccess = () => {
    setShowEditModal(false);
    setSelectedStudent(null);
    fetchStudents(); // Refresh the list
    toast.success('Student updated successfully');
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);

  const exportToCSV = () => {
    const headers = ['Student ID', 'Roll No', 'Name', 'Father\'s Name', 'Mother\'s Name', 'Gender', 'Phone', 'Class', 'Section'];
    const csvData = filteredStudents.map(student => [
      student.studentId,
      student.rollNo,
      student.name,
      student.fatherName || '-',
      student.motherName || '-',
      student.gender,
      student.phone || '-',
      `Class ${student.classId?.className}`,
      `Section ${student.sectionId?.sectionName}`
    ]);

    const csvContent = [headers.join(','), ...csvData.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students_class_${selectedClass}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printList = () => {
    const printWindow = window.open('', '_blank');
    const classInfo = classes.find(c => c._id === selectedClass);
    const sectionInfo = sections.find(s => s._id === selectedSection);

    printWindow.document.write(`
      <html>
        <head>
          <title>Student List - Class ${classInfo?.className} ${sectionInfo ? `Section ${sectionInfo.sectionName}` : ''}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #6366f1; color: white; padding: 10px; text-align: left; }
            td { padding: 8px; border-bottom: 1px solid #ddd; }
            tr:hover { background: #f5f5f5; }
            .header { margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Student List - Class ${classInfo?.className} ${sectionInfo ? `Section ${sectionInfo.sectionName}` : ''}</h1>
            <p>Total Students: ${filteredStudents.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student ID</th>
                <th>Name</th>
                <th>Father's Name</th>
                <th>Gender</th>
                <th>Phone</th>
              </tr>
            </thead>
            <tbody>
              ${filteredStudents.map(student => `
                <tr>
                  <td>${student.rollNo}</td>
                  <td>${student.studentId}</td>
                  <td>${student.name}</td>
                  <td>${student.fatherName || '-'}</td>
                  <td>${student.gender}</td>
                  <td>${student.phone || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading && !students.length) return <Loader fullPage />;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Student Management</h1>
          <p className={styles.subtitle}>View and manage students by class</p>
        </div>
        <button 
          onClick={() => navigate('/admissions')}
          className={styles.addButton}
        >
          <FiUserPlus /> New Admission
        </button>
      </div>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#e0e7ff', color: '#6366f1' }}>
            <FiUsers />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Students</span>
            <span className={styles.statValue}>{stats.totalStudents}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#d1fae5', color: '#10b981' }}>
            <FiUserCheck />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Boys</span>
            <span className={styles.statValue}>{stats.boysCount}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FiUserCheck />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Girls</span>
            <span className={styles.statValue}>{stats.girlsCount}</span>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FiUsers />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Total Classes</span>
            <span className={styles.statValue}>{stats.totalClasses}</span>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className={styles.filtersCard}>
        <div className={styles.filtersRow}>
          <div className={styles.filterGroup}>
            <label>Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="">Select Class</option>
              {classes.map(cls => (
                <option key={cls._id} value={cls._id}>
                  Class {cls.className}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>Section</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className={styles.filterSelect}
              disabled={!selectedClass}
            >
              <option value="">All Sections</option>
              {sections.map(section => (
                <option key={section._id} value={section._id}>
                  Section {section.sectionName}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>Gender</label>
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="ALL">All</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className={styles.searchGroup}>
            <FiSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name, ID, roll no..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        {selectedClass && (
          <div className={styles.actionBar}>
            <div className={styles.studentCount}>
              Total Students: <strong>{filteredStudents.length}</strong>
            </div>
            <div className={styles.actionButtons}>
              <button onClick={exportToCSV} className={styles.actionBtn}>
                <FiDownload /> Export CSV
              </button>
              <button onClick={printList} className={styles.actionBtn}>
                <FiPrinter /> Print
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Students Table */}
      {selectedClass ? (
        <>
          {loading ? (
            <Loader />
          ) : filteredStudents.length > 0 ? (
            <div className={styles.tableContainer}>
              <table className={styles.studentTable}>
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Student ID</th>
                    <th>Name</th>
                    <th>Father's Name</th>
                    <th>Gender</th>
                    <th>Phone</th>
                    <th>Section</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map(student => (
                    <tr key={student._id} className={styles.tableRow}>
                      <td>
                        <span className={styles.rollNo}>#{student.rollNo}</span>
                      </td>
                      <td>
                        <span className={styles.studentId}>{student.studentId}</span>
                      </td>
                      <td>
                        <div className={styles.studentName}>
                          <div className={styles.avatar}>
                            {student.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{student.name}</span>
                        </div>
                      </td>
                      <td>{student.fatherName || '-'}</td>
                      <td>
                        <span className={`${styles.genderBadge} ${styles[student.gender?.toLowerCase()]}`}>
                          {student.gender}
                        </span>
                      </td>
                      <td>{student.phone || '-'}</td>
                      <td>
                        <span className={styles.sectionBadge}>
                          {student.sectionId?.sectionName}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionCell}>
                          <button
                            onClick={() => handleViewDetails(student)}
                            className={`${styles.iconBtn} ${styles.viewBtn}`}
                            title="View Details"
                          >
                            <FiEye />
                          </button>
                          <button
                            onClick={() => handleEdit(student)}
                            className={`${styles.iconBtn} ${styles.editBtn}`}
                            title="Edit Student"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={() => handleDelete(student)}
                            className={`${styles.iconBtn} ${styles.deleteBtn}`}
                            title="Delete Student"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className={styles.pageBtn}
                  >
                    <FiChevronLeft />
                  </button>
                  
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`${styles.pageBtn} ${currentPage === i + 1 ? styles.activePage : ''}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className={styles.pageBtn}
                  >
                    <FiChevronRight />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <FiUsers size={48} />
              <h3>No Students Found</h3>
              <p>No students are enrolled in this class/section yet.</p>
              <button 
                onClick={() => navigate('/admissions')}
                className={styles.emptyStateBtn}
              >
                <FiUserPlus /> New Admission
              </button>
            </div>
          )}
        </>
      ) : (
        <div className={styles.selectClassPrompt}>
          <FiUsers size={64} />
          <h3>Select a Class</h3>
          <p>Please select a class to view students</p>
        </div>
      )}

      {/* Student Details Modal */}
      {showDetailsModal && selectedStudent && (
        <StudentDetailsModal
          student={selectedStudent}
          onClose={() => setShowDetailsModal(false)}
        />
      )}

      {/* Edit Student Modal */}
      {showEditModal && selectedStudent && (
        <EditStudentModal
          student={selectedStudent}
          onClose={() => {
            setShowEditModal(false);
            setSelectedStudent(null);
          }}
          onSuccess={handleEditSuccess}
        />
      )}
    </div>
  );
};

export default Students;