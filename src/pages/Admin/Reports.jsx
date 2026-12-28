import { API_URL } from '../../Api/config';
import React, { useState, useEffect } from 'react';
import axios from '../../Api/apiClient';
import { Banknote, Crown, UserRoundCheck, Users } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import Pagination from '../../Components/Common/Pagination';
import usePagination from '../../utils/usePagination';
import { money, rupees } from '../../utils/planText';
import { timeRangeOptions } from '../../Components/admin/utilities/timeRangeOptions';

function Reports() {
  const baseURL = API_URL;
  const token = localStorage.getItem('access');

  const [userGrowthData, setUserGrowthData] = useState([]);
  const [timeRange, setTimeRange] = useState(new Date().getFullYear());
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dollarRevenue, setDollarRevenue] = useState(0);
  const [activeSubscribers, setActiveSubscribers] = useState(0);
  const [totalPlans, setTotalPlans] = useState(0);
  const [totalSubscribers, setTotalSubscribers] = useState(0);
  const [sales, setSales] = useState([]);
  const { pageItems: currentSales, pager } = usePagination(sales, 10);


  useEffect(()=>{
    getSalesReport();
    getSubscriptionGrowthReport(timeRange);
  },[])

  const getSubscriptionGrowthReport = async (timeRange) => {
    try {
      const response = await axios.get(`${baseURL}/dashboard/subscription-growth/`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          },
          params: {
            year: timeRange,  // <-- Pass year as query param
          },
      });

   const transformedData = Object.keys(response.data).map(monthKey => ({
      month: monthKey.charAt(0).toUpperCase() + monthKey.slice(1),
      no_employers: response.data[monthKey].no_employers,
      payments: response.data[monthKey].payments,
      payments_usd: response.data[monthKey].payments_usd,
    }));


    setUserGrowthData(transformedData);
      
    } catch (error) {
      console.error('Error fetching subscription growth report:', error);
    }
  };

  const handleTimePeriodChange = (selectedValue) => {
    setTimeRange(selectedValue);  // Update state with selected value
    getSubscriptionGrowthReport(selectedValue);  // Trigger API call
  };

  const getSalesReport = async ()=>{
    try{
      const response = await axios.get(`${baseURL}/dashboard/salesReport/`,{  headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          }});
      
      if (response.status === 200) {
        setTotalRevenue(response.data.total_revenue);
        setDollarRevenue(response.data.total_revenue_usd);
        setActiveSubscribers(response.data.activeSubscribers);
        setTotalPlans(response.data.total_plans);
        setTotalSubscribers(response.data.total_subscribers);
        setSales(response.data.sales);
        
      }
    }
    catch (error){
      console.error('Error fetching sales report:', error);
    }
  };

  return (
    <div className="ccl-content-wrapper">
      <div className="ccl-main-content">
        <div className="admin-section">
          
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div className="admin-stat-title">
              <span>Total revenue</span>
            </div>
            <div className="admin-stat-value">
              <span>{rupees(totalRevenue)}</span>
              {dollarRevenue > 0 && <span className="dollar-revenue">{money({ amount: dollarRevenue, currency: 'USD' })}</span>}
            </div>
            <div className="admin-stat-icon candidate-icon"><Banknote /></div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-title">
              <span>Subscription plans</span>
            </div>
            <div className="admin-stat-value">
              <span>{totalPlans}</span>
            </div>
            <div className="admin-stat-icon employer-icon"><Crown /></div>
          </div>

          <div className="admin-stat-card">
            <div className="admin-stat-title">
              <span>Active Subscribers</span>
            </div>
            <div className="admin-stat-value">
              <span>{activeSubscribers}</span>
            </div>
            <div className="admin-stat-icon job-icon"><UserRoundCheck /></div>
          </div>
          
          <div className="admin-stat-card">
            <div className="admin-stat-title">
            <span>Total Subscribers</span>
            </div>
            <div className="admin-stat-value">
              <span>{totalSubscribers}</span>
            </div>
            <div className="admin-stat-icon pending-icon"><Users /></div>
          </div>
        </div>
         
        </div>
         {/* Charts Row */}
        <div className="admin-section admin-charts-row">
          {/* User Growth Chart */}
          <div className="admin-chart-card">
            <div className="admin-chart-header">
              <h2 className="admin-section-title">Subscription growth</h2>
              <select 
                className="admin-time-range-select"
                value={timeRange}
                onChange={(e) => handleTimePeriodChange(Number(e.target.value))}  // Update state on change
              >
                {timeRangeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-chart-container">
              {userGrowthData ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={userGrowthData} margin={{ top: 8, right: 28, bottom: 4, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" /> {/* <-- Use 'month' key */}
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="no_employers" stroke="var(--accent)" strokeWidth={2} name="Employers" />
                    <Line type="monotone" dataKey="payments" stroke="var(--primary)" strokeWidth={2} name="Payments (₹)" />
                    <Line type="monotone" dataKey="payments_usd" stroke="#f59e0b" strokeWidth={2} name="Payments ($)" />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-no-data">No growth data available</div>
              )}
            </div>
          </div>
        </div>
        {/* Subscription Table Section */}
      <div className="admin-section admin-subscription-table">
        <h2 className="admin-section-title">Employer Subscriptions History</h2>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Employer</th>
                <th>Plan</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Transaction ID</th>
                <th>Status</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {sales.length > 0 ? (
                currentSales.map((sale, index) => (
                  <tr key={sale.id ?? index}>
                    <td>{sale.employer?.user_name || 'N/A'}</td>
                    <td>{sale.plan?.name || 'N/A'}</td>
                    <td>{sale.start_date ? sale.start_date.slice(0, 10) : 'N/A'}</td>
                    <td>{sale.end_date ? sale.end_date.slice(0, 10) : 'N/A'}</td>
                    <td>{sale.payment?.transaction_id || 'N/A'}</td>
                    <td>{sale.status}</td>
                    <td>{sale.payment ? money({ amount: sale.payment.amount, currency: sale.payment.currency }) : 'N/A'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-no-data">
                    No subscriptions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination {...pager} />
      </div>
      </div>
    </div>
  );
}

export default Reports;