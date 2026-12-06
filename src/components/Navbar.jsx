import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import logo from "../assets/LogoText.svg";
import profilePic from "../assets/profile.jpg";
import { logout } from "../Redux/userActions";

const Navbar = () => {
  const user = useSelector((state) => state.user.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <nav className="bg-white p-4 relative top-0 w-full shadow-md min-h-[70px]">
      <div className="container mx-auto flex justify-between items-center fixed ">
        <Link to="/" className="flex items-center">
          <img src={logo} alt="MindMeld Logo" className="h-10 mr-2" />
        </Link>
        <div className="flex items-center">
          <Link to="/leaderboard" className="text-black mr-4">
            LeaderBoard
          </Link>
          <Link to="/all" className="text-black mr-4">
            All Tests
          </Link>

          {user ? (
            <>
              <Link to="/dashboard" className="flex items-center text-black mr-4">
                <img
                  src={profilePic}
                  alt="Profile"
                  className="h-8 w-8 rounded-full object-cover mr-2"
                />
                {user.name || "Profile"}
              </Link>
              <button onClick={handleLogout} className="text-black mr-4">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-black mr-4">
                Login
              </Link>
              <Link to="/register" className="text-black mr-4">
                Register
              </Link>
              <Link to="/dashboard" className="text-black mr-4">
                Dashboard
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
