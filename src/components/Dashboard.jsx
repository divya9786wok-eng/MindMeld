import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearUser } from "../Redux/userActions";
import profilePic from "../assets/profile.jpg";

// Games that belong to each category (only routes that exist in App.js)
const ACTIVITIES = {
  memory: [
    { name: "Card Flip Game", link: "/card-flip-game" },
    { name: "Multi Word Typing", link: "/multi-word-typing" },
    { name: "Pattern Recall", link: "/pattern-recall-game" },
  ],
  attention: [{ name: "Whack-a-Mole", link: "/whack-a-mole" }],
  focus: [
    { name: "Dual N-Back Test", link: "/2-back-test" },
    { name: "Shape Color Matching", link: "/shape-color-matching" },
    { name: "Stroop Test", link: "/stroop-test" },
  ],
  problemSolving: [{ name: "Tower of Hanoi", link: "/tower-of-hanoi" }],
};

const label = (type) =>
  type === "problemSolving"
    ? "Problem Solving"
    : type.charAt(0).toUpperCase() + type.slice(1);

// Radar chart drawn from the user's real scores (0-100)
const RadarChart = ({ categories }) => {
  const size = 240;
  const c = size / 2;
  const r = 85;
  const n = categories.length || 1;
  const point = (i, value) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [c + r * value * Math.cos(angle), c + r * value * Math.sin(angle)];
  };
  const ring = (v) =>
    categories.map((_, i) => point(i, v).join(",")).join(" ");
  const data = categories
    .map((cat, i) => point(i, Math.min(Math.max(cat.pscore || 0, 0), 100) / 100).join(","))
    .join(" ");

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="w-full mt-4">
      {[0.25, 0.5, 0.75, 1].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="#bfdbfe" strokeWidth="1" />
      ))}
      {categories.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="#bfdbfe" />;
      })}
      <polygon points={data} fill="rgba(59,130,246,0.35)" stroke="#2563eb" strokeWidth="2" />
      {categories.map((cat, i) => {
        const [x, y] = point(i, 1.2);
        return (
          <text key={i} x={x} y={y} fontSize="9" textAnchor="middle" fill="#374151">
            {label(cat.type)}
          </text>
        );
      })}
    </svg>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user) || {};
  const Category = user.Category || [];
  const [selected, setSelected] = useState(Category[0] ? Category[0].type : "memory");

  const logout = () => {
    dispatch(clearUser());
    navigate("/");
  };

  // Current month, always up to date
  const now = new Date();
  const dateRange = `01 - ${now.getDate()} ${now.toLocaleString("en-US", {
    month: "long",
  })}, ${now.getFullYear()}`;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex">
        <aside className="w-1/4 bg-white p-6 rounded-lg shadow-md">
          <img
            src={profilePic}
            alt="Profile"
            className="w-24 h-24 rounded-full mx-auto mb-4"
          />
          <h2 className="text-xl font-bold text-center">{user.name}</h2>
          <p className="text-center text-gray-600">{user.email}</p>
          <p className="mt-4">
            <strong>Age:</strong> {user.age}
          </p>
          <p>
            <strong>Occupation:</strong> {user.occupation}
          </p>
          <RadarChart categories={Category} />
          <button
            onClick={logout}
            className="mt-4 bg-red-500 text-white py-2 px-4 rounded"
          >
            Logout
          </button>
        </aside>

        <main className="flex-1 ml-8">
          <h2 className="text-3xl font-bold mb-4">Cognitive Health Overview</h2>
          <p className="text-gray-600 mb-8">{dateRange}</p>

          <div className="grid grid-cols-4 gap-4 mb-8">
            {Category.map((cat, index) => (
              <div key={index} className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="text-lg font-bold">{label(cat.type)}</h3>
                <p className="text-2xl font-bold">
                  {((cat.pscore || 0) / 10).toFixed(1)}/10
                </p>
                <p className={cat.pscore > 70 ? "text-blue-500" : "text-orange-500"}>
                  {cat.pscore > 70 ? "Outstanding" : "Average"}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h3 className="text-lg font-bold mb-4">Suggested activities:</h3>
            <div className="flex flex-wrap gap-3 mb-4">
              {Category.map((cat) => (
                <button
                  key={cat.type}
                  onClick={() => setSelected(cat.type)}
                  className={
                    "text-sm font-semibold px-3 py-1 rounded-full " +
                    (selected === cat.type
                      ? "bg-orange-100 text-orange-600"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200")
                  }
                >
                  {label(cat.type)} Activities
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              {(ACTIVITIES[selected] || []).map((g) => (
                <Link
                  key={g.link}
                  to={g.link}
                  className="bg-green-100 text-green-700 text-sm font-semibold px-3 py-1 rounded-full hover:bg-green-200"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h3 className="text-lg font-bold mb-4">Activity Charts</h3>
            {Category.map((cat, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>{label(cat.type)}</span>
                  <span>{Math.round(cat.pscore || 0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-500 h-3 rounded-full"
                    style={{ width: `${Math.min(Math.max(cat.pscore || 0, 0), 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
