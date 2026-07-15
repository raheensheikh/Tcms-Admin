import React, { useState, useEffect } from "react";
import { CCard, CCardBody, CCol, CRow, CSpinner } from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilGroup,
} from "@coreui/icons";
import { getDashboardStats } from "../../services";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalBCBACounts: 0,
    totalStakeHolderCounts: 0,
    totalClientCounts: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoading(true);
      
      const { error, response } = await getDashboardStats();
      
      if (error) {
        toast.error(error);
        setLoading(false);
        return;
      }
      
      if (response?.data?.status === true) {
        setDashboardData({
          totalBCBACounts: response.data.data.totalBCBACounts || 0,
          totalStakeHolderCounts: response.data.data.totalStakeHolderCounts || 0,
          totalClientCounts: response.data.data.totalClientCounts || 0,
        });
      }
      
      setLoading(false);
    };

    fetchDashboardStats();
  }, []);

  const stats = [
    {
      title: "Total BCBA",
      value: dashboardData.totalBCBACounts?.toString() || "0",
      icon: cilGroup,
      color: "primary",
    },
    {
      title: "Total StakeHolder",
      value: dashboardData.totalStakeHolderCounts?.toString() || "0",
      icon: cilGroup,
      color: "warning",
    },
    {
      title: "Total Client",
      value: dashboardData.totalClientCounts?.toString() || "0",
      icon: cilGroup,
      color: "success",
    },
  ];

  if (loading) {
    return (
      <div className="dashboardPage">
        <h4 className="heading mb-4">Dashboard</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <>
      <h4 className="heading mb-4">Dashboard</h4>
      {/* Statistics Cards */}
      <CRow className="mb-2">
        {stats.map((stat, index) => (
          <CCol key={index} sm={6} lg={4} xl={4}>
            <CCard className="text-center counterCard mb-2">
              <CCardBody>
                <div className={`text-${stat.color} mb-2`}>
                  <CIcon icon={stat.icon} size="2xl" />
                </div>
                <h2 className="mb-1">{stat.value}</h2>
                <p className="text-body-secondary mb-1">{stat.title}</p>
              </CCardBody>
            </CCard>
          </CCol>
        ))}
      </CRow>
    </>
  );
};

export default Dashboard;
