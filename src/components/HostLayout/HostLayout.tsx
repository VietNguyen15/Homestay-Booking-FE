import React from 'react';
import { Outlet } from 'react-router-dom';
import HostSidebar from './HostSideBar';
import './HostLayout.css';

const HostLayout: React.FC = () => {
  return (
    <div className="host-layout">
      <HostSidebar />
      <div className="host-content">
        <Outlet />
      </div>
    </div>
  );
};

export default HostLayout;