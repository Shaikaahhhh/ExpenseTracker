import { useState, useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import MonthlyReport from './components/MonthlyReport';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import IncomeManagement from './components/IncomeManagement';

function App() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [showIncomeSetup, setShowIncomeSetup] = useState(false);

  // App state
  const [currentView, setCurrentView] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [regSuccess, setRegSuccess] = useState('');

  // Check for stored authentication
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      }
    } catch (e) {
      console.error('Failed to parse stored user:', e);
      localStorage.removeItem('currentUser');
    }
  }, []);

  const handleLogin = (credentials) => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const user = users.find(u =>
      (u.email === credentials.emailOrPhone || u.phone === credentials.emailOrPhone) &&
      u.pin === credentials.pin
    );

    if (user) {
      setCurrentUser(user);
      setIsAuthenticated(true);
      localStorage.setItem('currentUser', JSON.stringify(user));
      setRegSuccess('');
      return true;
    }
    return false;
  };

  const handleRegister = (registrationData) => {
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const families = JSON.parse(localStorage.getItem('registeredFamilies') || '[]');

    if (registrationData.role === 'head') {
      // Create new family
      const newFamily = {
        name: registrationData.familyName,
        code: registrationData.familyCode,
        headUser: registrationData.email || registrationData.phone,
        membersList: registrationData.members // List of names/contacts expected
      };

      const newUser = {
        id: Date.now().toString(),
        ...registrationData,
        familyCode: registrationData.familyCode,
        registrationDate: new Date().toISOString().split('T')[0]
      };

      localStorage.setItem('registeredFamilies', JSON.stringify([...families, newFamily]));
      localStorage.setItem('registeredUsers', JSON.stringify([...users, newUser]));

      setRegSuccess('Family registration successful! Please login with your PIN.');
      setAuthView('login');
    } else {
      // Validate member registration
      const family = families.find(f => f.code === registrationData.familyCode);

      if (!family) {
        return { success: false, message: 'Invalid family code.' };
      }

      // Check if member details match those provided by head
      const isPreRegistered = family.membersList.some(m =>
        m.name.toLowerCase() === registrationData.name.toLowerCase() &&
        m.contact.toLowerCase() === (registrationData.email || registrationData.phone).toLowerCase()
      );

      if (!isPreRegistered) {
        return { success: false, message: 'Your details do not match the information provided by your family head. Please contact them.' };
      }

      const newUser = {
        id: Date.now().toString(),
        ...registrationData,
        registrationDate: new Date().toISOString().split('T')[0]
      };

      localStorage.setItem('registeredUsers', JSON.stringify([...users, newUser]));

      setRegSuccess('Registration successful! Please login with your PIN.');
      setAuthView('login');
      return { success: true };
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
    setCurrentView('dashboard');
    setShowIncomeSetup(false);
  };

  const handleIncomeSave = (incomeData) => {
    // TODO: Save income data to backend
    console.log('Income data saved:', incomeData);
    // Update user with income data
    const updatedUser = { ...currentUser, income: incomeData };
    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  const addTransaction = (transaction) => {
    const newTransaction = {
      ...transaction,
      id: Date.now(),
      date: new Date(transaction.date),
      userId: currentUser.id,
    };
    setTransactions([newTransaction, ...transactions]);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const updateFamilyMembers = (newMembers) => {
    const families = JSON.parse(localStorage.getItem('registeredFamilies') || '[]');
    const updatedFamilies = families.map(f => {
      if (f.code === currentUser.familyCode) {
        return { ...f, membersList: newMembers };
      }
      return f;
    });
    localStorage.setItem('registeredFamilies', JSON.stringify(updatedFamilies));
  };

  const updateUserDetails = (updatedData) => {
    const updatedUser = { ...currentUser, ...updatedData };
    setCurrentUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));

    // Also update in registeredUsers list
    const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, ...updatedData };
      }
      return u;
    });
    localStorage.setItem('registeredUsers', JSON.stringify(updatedUsers));
  };

  const renderView = () => {
    // Show income setup if needed
    if (showIncomeSetup) {
      return (
        <IncomeManagement
          user={currentUser}
          onSave={handleIncomeSave}
          onBack={() => setShowIncomeSetup(false)}
        />
      );
    }

    // Show income management view
    if (currentView === 'income') {
      return (
        <IncomeManagement
          user={currentUser}
          onSave={handleIncomeSave}
          onBack={() => setCurrentView('dashboard')}
        />
      );
    }

    // Regular views
    switch (currentView) {
      case 'dashboard':
        return <Dashboard
          user={currentUser}
          transactions={transactions}
          setCurrentView={setCurrentView}
          onUpdateMembers={updateFamilyMembers}
          onUpdateUser={updateUserDetails}
        />;
      case 'add':
        return <TransactionForm onSubmit={addTransaction} onCancel={() => setCurrentView('dashboard')} />;
      case 'transactions':
        return <TransactionList transactions={transactions} onDelete={deleteTransaction} onBack={() => setCurrentView('dashboard')} />;
      case 'reports':
        return <MonthlyReport transactions={transactions} onBack={() => setCurrentView('dashboard')} />;
      default:
        return <Dashboard transactions={transactions} setCurrentView={setCurrentView} />;
    }
  };

  // Show authentication screens if not logged in
  if (!isAuthenticated) {
    return (
      <div className="app">
        {authView === 'login' ? (
          <Login
            onLogin={handleLogin}
            onSwitchToRegister={() => setAuthView('register')}
            successMessage={regSuccess}
          />
        ) : (
          <Register
            onRegister={handleRegister}
            onSwitchToLogin={() => setAuthView('login')}
          />
        )}
      </div>
    );
  }

  // Show main app if authenticated
  return (
    <div className="app">
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={currentUser}
        onLogout={handleLogout}
      />
      <main className="main-content">
        {renderView()}
      </main>
    </div>
  );
}

export default App;
