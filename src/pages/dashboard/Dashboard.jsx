import { useState } from 'react';
import { 
  FiUsers, 
  FiUserCheck, 
  FiBookOpen, 
  FiDollarSign,
  FiTrendingUp,
  FiCalendar
} from 'react-icons/fi';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const stats = [
    { 
      title: 'Total Students', 
      value: '1,234', 
      change: '+12%', 
      icon: FiUsers, 
      color: '#6366f1',
      bgColor: '#e0e7ff'
    },
    { 
      title: 'Total Teachers', 
      value: '56', 
      change: '+4%', 
      icon: FiUserCheck, 
      color: '#10b981',
      bgColor: '#d1fae5'
    },
    { 
      title: 'Active Courses', 
      value: '24', 
      change: '+2', 
      icon: FiBookOpen, 
      color: '#f59e0b',
      bgColor: '#fef3c7'
    },
    { 
      title: 'Monthly Revenue', 
      value: '₹2.4L', 
      change: '+18%', 
      icon: FiDollarSign, 
      color: '#ef4444',
      bgColor: '#fee2e2'
    },
  ];

  const recentActivities = [
    { action: 'New student enrolled', user: 'Rahul Sharma', time: '5 minutes ago' },
    { action: 'Fee payment received', user: 'Priya Patel', time: '1 hour ago' },
    { action: 'Attendance marked', user: 'Class 10A', time: '3 hours ago' },
    { action: 'Exam results published', user: 'Class 12', time: '5 hours ago' },
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.welcomeSection}>
        <h1 className={styles.welcomeTitle}>Dashboard Overview</h1>
        <p className={styles.welcomeText}>
          Welcome back! Here's what's happening with your school today.
        </p>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} className={styles.statCard}>
            <div className={styles.statHeader}>
              <div 
                className={styles.statIcon}
                style={{ backgroundColor: stat.bgColor, color: stat.color }}
              >
                <stat.icon />
              </div>
              <span className={styles.statChange}>{stat.change}</span>
            </div>
            <div className={styles.statFooter}>
              <h3 className={styles.statTitle}>{stat.title}</h3>
              <p className={styles.statValue}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.dashboardGrid}>
        <div className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>Attendance Overview</h3>
            <FiCalendar />
          </div>
          <div className={styles.chartPlaceholder}>
            <div className={styles.barChart}>
              {[85, 92, 78, 95, 88, 76, 90].map((height, i) => (
                <div key={i} className={styles.barContainer}>
                  <div 
                    className={styles.bar}
                    style={{ height: `${height}%` }}
                  >
                    <span className={styles.barValue}>{height}%</span>
                  </div>
                  <span className={styles.barLabel}>Day {i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.activityCard}>
          <div className={styles.cardHeader}>
            <h3>Recent Activities</h3>
            <FiTrendingUp />
          </div>
          <div className={styles.activityList}>
            {recentActivities.map((activity, index) => (
              <div key={index} className={styles.activityItem}>
                <div className={styles.activityDot}></div>
                <div className={styles.activityContent}>
                  <p className={styles.activityAction}>{activity.action}</p>
                  <p className={styles.activityMeta}>
                    {activity.user} • {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;