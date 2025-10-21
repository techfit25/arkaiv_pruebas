import React from 'react';

const NotificationBell = ({ pet, onOpenAlerts }) => {
  return (
    <button className="notification-bell" onClick={onOpenAlerts}>
      🔔
    </button>
  );
};

export default NotificationBell;

