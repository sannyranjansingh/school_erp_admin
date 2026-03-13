import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiHome, 
  FiUsers, 
  FiBookOpen, 
  FiCalendar,
  FiDollarSign,
  FiSettings,
  FiLogOut,
  FiPieChart,
  FiUserPlus,
  FiUserCheck,
  FiMenu
} from 'react-icons/fi';
import styles from './Sidebar.module.css';

const Sidebar = ({ collapsed }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
  { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { path: '/class-section', icon: FiBookOpen, label: 'Classes & Sections' },
  { path: '/admissions', icon: FiUserPlus, label: 'Admissions' },
  { path: '/students', icon: FiUsers, label: 'Students' },
  { path: '/teachers', icon: FiUserCheck, label: 'Teachers' },
  { path: '/attendance', icon: FiCalendar, label: 'Attendance' },
  { path: '/fees', icon: FiDollarSign, label: 'Fees' },
  { path: '/reports', icon: FiPieChart, label: 'Reports' },
  { path: '/settings', icon: FiSettings, label: 'Settings' },
];

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.logo}>
        {collapsed ? <h2>ERP</h2> : <h2>SchoolERP</h2>}
      </div>

      <nav className={styles.nav}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
            title={collapsed ? item.label : ''}
          >
            <item.icon className={styles.icon} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className={styles.userInfo}>
        <div className={styles.userAvatar}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        {!collapsed && (
          <div className={styles.userDetails}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userRole}>{user?.role}</p>
          </div>
        )}
        <button onClick={handleLogout} className={styles.logoutBtn} title="Logout">
          <FiLogOut />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;