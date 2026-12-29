// import { Navigate, Route, Routes } from 'react-router-dom'
// import { GuestRoute, ProtectedRoute } from './components/RouteGuards'
// import AppLayout from './components/AppLayout'
// import Login from './pages/Login'
// import Signup from './pages/Signup'
// import VerifyOtp from './pages/VerifyOtp'
// import Home from './pages/Home'
// import Transactions from './pages/Transactions'
// import Analysis from './pages/Analysis'
// import Discover from './pages/Discover'

// import Investments from './pages/Investments'

// export default function App() {
//   return (
//     <Routes>
//       <Route element={<GuestRoute />}>
//         <Route path="/login" element={<Login />} />
//         <Route path="/signup" element={<Signup />} />
//         <Route path="/verify-otp" element={<VerifyOtp />} />
//       </Route>
//       <Route element={<ProtectedRoute />}>
//         <Route element={<AppLayout />}>
//           <Route path="/home" element={<Home />} />
//           <Route path="/transactions" element={<Transactions />} />
//           <Route path="/analysis" element={<Analysis />} />
//           <Route path="/investments" element={<Investments />} />
//           <Route path="/discover" element={<Discover />} />
//         </Route>
//       </Route>
//       <Route path="*" element={<Navigate to="/home" replace />} />
//     </Routes>
//   )
// }





// === v2 ===



import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute, ProtectedRoute } from './components/RouteGuards'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import Signup from './pages/Signup'
import VerifyOtp from './pages/VerifyOtp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import Home from './pages/Home'
import Transactions from './pages/Transactions'
import Analysis from './pages/Analysis'
import Discover from './pages/Discover'

import Investments from './pages/Investments'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/investments" element={<Investments />} />
          <Route path="/discover" element={<Discover />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  )
}

