const CognitiveMetric = require("../models/CognitiveMetric");
const User = require("../models/userModel");

const cogni = async (req, res) => {
  const { sex, age, gameId, userCategory } = req.body.userDetails;
  // Always treat the score as a number (it can arrive as a string like "100.00")
  const userScore = Number(req.body.userDetails.userScore) || 0;

  // Determine age range
  let ageRange = "";
  if (age >= 18 && age <= 24) ageRange = "18-24";
  else if (age >= 25 && age <= 34) ageRange = "25-34";
  else if (age >= 35 && age <= 44) ageRange = "35-44";
  else if (age >= 45 && age <= 54) ageRange = "45-54";

  try {
    // Reference data for comparison (optional: the score is saved even if it is missing)
    const metric = await CognitiveMetric.findOne({ sex, ageRange, gameId });

    let zScore = null;
    if (metric && metric.metrics && metric.metrics.stdAccuracy) {
      zScore =
        (userScore - metric.metrics.meanAccuracy) / metric.metrics.stdAccuracy;
    }

    const user = await User.findOne({ email: req.user.email });
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }
    if (!user.Category) {
      return res.status(400).json({ error: "Category not found in user data." });
    }

    const category = user.Category.find((cat) => cat.type === userCategory);
    if (!category) {
      return res
        .status(400)
        .json({ error: "Category not found in user's categories." });
    }

    // Running average of the user's scores in this category
    const newScore =
      (userScore + category.count * category.pscore) / (category.count + 1);
    category.pscore = newScore;
    category.count = category.count + 1;

    await user.save();

    user.password = null;
    user._id = null;

    res.status(200).json({
      ageRange,
      metrics: metric ? metric.metrics : null,
      userZScore: zScore === null ? null : zScore.toFixed(2),
      user,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Error fetching metrics." });
  }
};

module.exports = { cogni };
