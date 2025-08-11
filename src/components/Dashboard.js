import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [recentAccounts, setRecentAccounts] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  useEffect(() => {
    const fetchRecentAccounts = async () => {
      if (currentUser) {
        try {
          const q = query(
            collection(db, 'accounts'),
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc'),
            limit(5)
          );
          const querySnapshot = await getDocs(q);
          const accountsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setRecentAccounts(accountsData);
        } catch (err) {
          console.error("Error fetching recent accounts:", err);
        } finally {
          setLoadingAccounts(false);
        }
      }
    };

    fetchRecentAccounts();
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button
          onClick={handleLogout}
          className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md"
        >
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link
          to="/add-account"
          className="block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100"
        >
          <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">Add New Account</h5>
          <p className="font-normal text-gray-700">Create a new customer or supplier account.</p>
        </Link>
        <Link
          to="/accounts"
          className="block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100"
        >
          <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">View Accounts</h5>
          <p className="font-normal text-gray-700">See a list of all your accounts.</p>
        </Link>
        <Link
          to="/add-transaction"
          className="block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100"
        >
          <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">Add Transaction</h5>
          <p className="font-normal text-gray-700">Record a new transaction.</p>
        </Link>
        <Link
          to="/transactions"
          className="block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100"
        >
          <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">All Transactions</h5>
          <p className="font-normal text-gray-700">View all transactions.</p>
        </Link>
      </div>

      {/* Data Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-xl font-bold mb-4">Recent Accounts</h3>
            {loadingAccounts ? <p>Loading...</p> : (
              <ul>
                {recentAccounts.length > 0 ? recentAccounts.map(acc => (
                  <li key={acc.id} className="border-b py-2">
                    <Link to={`/account/${acc.id}`} className="text-indigo-600 hover:underline">
                      {acc.name}
                    </Link>
                  </li>
                )) : <p>No recent accounts.</p>}
              </ul>
            )}
          </div>
        </div>
        <div className="lg:col-span-2">
          {/* Other widgets will go here */}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
