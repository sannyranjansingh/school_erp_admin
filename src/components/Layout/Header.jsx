import { useState } from 'react';
import { FiMenu, FiBell, FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './Header.module.css';

const Header = ({ toggleSidebar, collapsed }) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className={styles.header}>
      <button onClick={toggleSidebar} className={styles.menuBtn}>
        {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
      </button>

      <div className={styles.searchBar}>
        <FiSearch className={styles.searchIcon} />
        <input 
          type="text" 
          placeholder="Search..." 
          className={styles.searchInput}
        />
      </div>

      <div className={styles.rightSection}>
        <div className={styles.notificationWrapper}>
          <button 
            className={styles.notificationBtn}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <FiBell />
            <span className={styles.notificationBadge}>3</span>
          </button>
          
          {showNotifications && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notificationHeader}>
                <h4>Notifications</h4>
              </div>
              <div className={styles.notificationList}>
                <div className={styles.notificationItem}>
                  <p className={styles.notificationText}>New student registration</p>
                  <span className={styles.notificationTime}>5 min ago</span>
                </div>
                <div className={styles.notificationItem}>
                  <p className={styles.notificationText}>Fee payment received</p>
                  <span className={styles.notificationTime}>1 hour ago</span>
                </div>
                <div className={styles.notificationItem}>
                  <p className={styles.notificationText}>Teacher meeting at 3 PM</p>
                  <span className={styles.notificationTime}>2 hours ago</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;