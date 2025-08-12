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
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loadingBalance, setLoadingBalance] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (currentUser) {
        // Fetch recent accounts
        try {
          const acc_q = query(
            collection(db, 'accounts'),
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc'),
            limit(5)
          );
          const acc_snap = await getDocs(acc_q);
          setRecentAccounts(acc_snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (err) {
          console.error("Error fetching recent accounts:", err);
        } finally {
          setLoadingAccounts(false);
        }

        // Fetch all transactions for balance calculation and recents
        try {
          const trans_all_q = query(
            collection(db, 'transactions'),
            where('userId', '==', currentUser.uid),
            orderBy('createdAt', 'desc')
          );
          const trans_all_snap = await getDocs(trans_all_q);
          const allTransactions = trans_all_snap.docs.map(doc => doc.data());

          let balance = 0;
          allTransactions.forEach(t => {
            if (t.type === 'debit') {
              balance -= t.amount;
            } else {
              balance += t.amount;
            }
          });
          setTotalBalance(balance);

          setRecentTransactions(allTransactions.slice(0, 5).map((t, i) => ({...t, id: trans_all_snap.docs[i].id}) ));

        } catch (err) {
          console.error("Error fetching transactions:", err);
        } finally {
          setLoadingTransactions(false);
          setLoadingBalance(false);
        }
      }
    };

    fetchData();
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
        <button onClick={handleLogout} className="py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-md">
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Link to="/add-account" className="block p-6 bg-white border rounded-lg shadow hover:bg-gray-100">
          <h5 className="mb-2 text-2xl font-bold">Add New Account</h5>
          <p>Create a new customer or supplier account.</p>
        </Link>
        <Link to="/accounts" className="block p-6 bg-white border rounded-lg shadow hover:bg-gray-100">
          <h5 className="mb-2 text-2xl font-bold">View Accounts</h5>
          <p>See a list of all your accounts.</p>
        </Link>
        <Link to="/add-transaction" className="block p-6 bg-white border rounded-lg shadow hover:bg-gray-100">
          <h5 className="mb-2 text-2xl font-bold">Add Transaction</h5>
          <p>Record a new transaction.</p>
        </Link>
        <Link to="/transactions" className="block p-6 bg-white border rounded-lg shadow hover:bg-gray-100">
          <h5 className="mb-2 text-2xl font-bold">All Transactions</h5>
          <p>View all transactions.</p>
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h3 className="text-xl font-bold mb-4">Financial Overview</h3>
          {loadingBalance ? <p>Loading balance...</p> : (
            <p className={`text-3xl font-bold ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              Total Balance: ${totalBalance.toFixed(2)}
            </p>
          )}
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Recent Accounts</h3>
          {loadingAccounts ? <p>Loading...</p> : (
            <ul>
              {recentAccounts.length > 0 ? recentAccounts.map(acc => (
                <li key={acc.id} className="border-b py-2">
                  <Link to={`/account/${acc.id}`} className="text-indigo-600 hover:underline">{acc.name}</Link>
                </li>
              )) : <p>No recent accounts.</p>}
            </ul>
          )}
        </div>
        <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Recent Transactions</h3>
          {loadingTransactions ? <p>Loading...</p> : (
            <table className="min-w-full">
              <tbody>
                {recentTransactions.length > 0 ? recentTransactions.map(t => (
                  <tr key={t.id} className="border-b">
                    <td className="py-2">{t.date}</td>
                    <td>
                      <Link to={`/account/${t.accountId}`} className="text-indigo-600 hover:underline">
                        {t.accountName}
                      </Link>
                    </td>
                    <td className={`capitalize ${t.type === 'debit' ? 'text-red-600' : 'text-green-600'}`}>{t.type}</td>
                    <td className="text-right">${t.amount.toFixed(2)}</td>
                  </tr>
                )) : <tr><td>No recent transactions.</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
