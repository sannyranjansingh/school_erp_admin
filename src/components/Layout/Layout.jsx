import { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import styles from './Layout.module.css';

const Layout = ({ children, sidebarCollapsed, setSidebarCollapsed }) => {
  return (
    <div className={styles.layout}>
      <Sidebar collapsed={sidebarCollapsed} />
      <div className={`${styles.mainContent} ${sidebarCollapsed ? styles.collapsed : ''}`}>
        <Header 
          toggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} 
          collapsed={sidebarCollapsed} 
        />
        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;