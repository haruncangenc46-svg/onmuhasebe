import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const TransactionList = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchTransactions = async () => {
      if (currentUser) {
        try {
          const q = query(
            collection(db, 'transactions'),
            where('userId', '==', currentUser.uid),
            orderBy('date', 'desc')
          );
          const querySnapshot = await getDocs(q);
          const transactionsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setTransactions(transactionsData);
        } catch (err) {
          setError("Error fetching transactions: " + err.message);
          console.error("Error fetching transactions:", err);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchTransactions();
  }, [currentUser]);

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-600">{error}</div>;
  }

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-4">All Transactions</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3 px-6 text-left">Date</th>
              <th className="py-3 px-6 text-left">Account</th>
              <th className="py-3 px-6 text-left">Type</th>
              <th className="py-3 px-6 text-left">Description</th>
              <th className="py-3 px-6 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {transactions.length > 0 ? (
              transactions.map((t) => (
                <tr key={t.id}>
                  <td className="py-4 px-6">{t.date}</td>
                  <td className="py-4 px-6">
                    <Link to={`/account/${t.accountId}`} className="text-indigo-600 hover:text-indigo-900">
                      {t.accountName}
                    </Link>
                  </td>
                  <td className={`py-4 px-6 capitalize ${t.type === 'debit' ? 'text-red-600' : 'text-green-600'}`}>
                    {t.type}
                  </td>
                  <td className="py-4 px-6">{t.description}</td>
                  <td className="py-4 px-6 text-right">${t.amount.toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="py-4 px-6 text-center text-gray-500">
                  No transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionList;
