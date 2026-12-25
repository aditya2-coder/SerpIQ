import KeywordTracking from "../models/keywordTracking.js";
import { keywordTracking } from "../services/keywordTrackingService.js"; // Fixed missing '/'


// Add a keyword to track
export const addKeyword = async (req, res) => {
  try {
    const { keyword, url } = req.body;
    if (!keyword || !url) {
      return res.status(400).json({ success: false, message: "keyword and url are required" });
    }


    // Extract domain from url
    let domain;
    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`; // Fixed extra quote
    try {
      const urlObj = new URL(normalizedUrl);
      domain = urlObj.hostname.replace("www.", ""); // Fixed urllObj -> urlObj
    } catch {
      return res.status(400).json({ success: false, message: "Invalid URL format" });
    }


    // Check if already tracking this keyword + domain
    const cleanKeyword = keyword.toLowerCase().trim();
    const existing = await KeywordTracking.findOne({
      userId: req.userId,
      keyword: cleanKeyword,
      domain,
    });
    if (existing) {
      return res.status(400).json({ success: false, message: "Already tracking this keyword for this domain" });
    }

    // Create tracking entry
    const tracking = await KeywordTracking.create({
      userId: req.userId,
      keyword: cleanKeyword,
      url: normalizedUrl,
      domain,
      status: "checking",
    });

    res.status(201).json({ success: true, message: "keyword tracking started", tracking });
    keywordTracking(tracking);
  } catch (error) {
    console.error("Add keyword error:", error.message);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Already tracking this keyword" });
    }
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Get all tracked keywords for user
export const getKeywords = async (req, res) => {
  try {
    const keywords = await KeywordTracking.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("-rankHistory");
    res.json({ success: true, keywords });
  } catch (error) {
    console.error("Get keywords error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Get a single keyword with full history
export const getKeyword = async (req, res) => {
  try {
    const tracking = await KeywordTracking.findOne({ _id: req.params.id, userId: req.userId });
    if (!tracking) {
      return res.status(404).json({ success: false, message: "keyword tracking not found" });
    }
    res.json({ success: true, tracking });
  } catch (error) {
    console.error("Get keyword error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Manually refresh a keyword ranking -- get latest ranking of keyword
export const refreshKeyword = async (req, res) => {
  try {
    const tracking = await KeywordTracking.findOne({ _id: req.params.id, userId: req.userId });
    if (!tracking) {
      return res.status(404).json({ success: false, message: "keyword tracking not found" });
    }
    tracking.status = "checking";
    await tracking.save();
    res.json({ success: true, message: "Rank check started" });
    keywordTracking(tracking);
  } catch (error) {
    console.error("Refresh keyword error:", error.message); // Fixed log label
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Delete keyword tracking
export const deleteKeyword = async (req, res) => {
  try {
    const deleted = await KeywordTracking.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "keyword tracking not found" });
    }
    res.json({ success: true, message: "Keyword tracking deleted" });
  } catch (error) {
    console.error("Delete keyword error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// Toggle tracking active/inactive
export const toggleKeyword = async (req, res) => {
  try {
    const tracking = await KeywordTracking.findOne({ _id: req.params.id, userId: req.userId });
    if (!tracking) {
      return res.status(404).json({ success: false, message: "keyword tracking not found" });
    }
    tracking.active = !tracking.active;
    await tracking.save();
    res.json({ success: true, message: `Tracking ${tracking.active ? "resumed" : "paused"}`, tracking });
  } catch (error) {
    console.error("Toggle keyword error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};