import { Router } from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";
import { requireAuth } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { validatePasswordStrength } from "../services/authService.js";

const router = Router();
router.use(requireAuth);

function normalizePhone(phone) {
  const raw = String(phone || "").trim();
  // Keep digits and + only.
  return raw.replace(/(?!^\+)[^\d]/g, "");
}

function normalizeIndianPhone(phone) {
  const normalized = normalizePhone(phone);
  // Accept formats:
  // - 10 digits: 9XXXXXXXXX
  // - +91XXXXXXXXXX
  // - 91XXXXXXXXXX
  let digits = normalized.replace(/^\+/, "");
  if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  }
  if (!/^\d{10}$/.test(digits)) return null;
  if (!/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

function pickStrings(obj, keys) {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = String(obj[k] ?? "").trim();
  }
  return out;
}

function validateContactPayload(payload) {
  const { name, relation, phone } = payload || {};
  if (!name || String(name).trim().length < 2) {
    throw new Error("Emergency contact name is required.");
  }
  if (!relation || String(relation).trim().length < 2) {
    throw new Error("Relationship is required.");
  }
  const normalized = normalizeIndianPhone(phone);
  if (!normalized) {
    throw new Error("Emergency contact phone must be a valid Indian number (10 digits or +91XXXXXXXXXX).");
  }
  return { name: String(name).trim(), relation: String(relation).trim(), phone: normalized };
}

router.get("/profile", async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select(
        "name email phone profilePictureUrl medicalInfo emergencyContacts"
      )
      .lean();

    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ profile: user });
  } catch (error) {
    next(error);
  }
});

router.put("/profile", async (req, res, next) => {
  try {
    // Keep email as read-only for now.
    if (req.body.email !== undefined) {
      return res.status(400).json({ message: "Email updates are not supported." });
    }

    const update = pickStrings(req.body, ["name", "phone"]);
    if (update.name !== undefined) {
      if (update.name.length < 2) throw new Error("Full name is too short.");
    }
    if (update.phone !== undefined) {
      update.phone = normalizePhone(update.phone);
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: update },
      { new: true }
    )
      .select("name email phone profilePictureUrl")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ profile: user, message: "Profile updated." });
  } catch (error) {
    next(error);
  }
});

router.put("/medical", async (req, res, next) => {
  try {
    const keys = ["bloodGroup", "allergies", "conditions", "medications", "notes"];
    const update = pickStrings(req.body, keys);

    if (update.bloodGroup && update.bloodGroup.length > 10) {
      throw new Error("Blood group looks too long.");
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { medicalInfo: update } },
      { new: true }
    )
      .select("medicalInfo")
      .lean();

    res.json({ medicalInfo: user.medicalInfo, message: "Medical info updated." });
  } catch (error) {
    next(error);
  }
});

router.post("/emergency-contact", async (req, res, next) => {
  try {
    const contact = validateContactPayload(req.body);

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { emergencyContacts: contact } },
      { new: true }
    )
      .select("emergencyContacts")
      .lean();

    res.json({ contacts: user.emergencyContacts, message: "Emergency contact added." });
  } catch (error) {
    next(error);
  }
});

router.put("/emergency-contact/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid contact id." });
    }
    const contact = validateContactPayload(req.body);

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const sub = user.emergencyContacts.id(req.params.id);
    if (!sub) return res.status(404).json({ message: "Contact not found." });

    sub.name = contact.name;
    sub.relation = contact.relation;
    sub.phone = contact.phone;

    await user.save();
    res.json({ contacts: user.emergencyContacts, message: "Emergency contact updated." });
  } catch (error) {
    next(error);
  }
});

router.delete("/emergency-contact/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid contact id." });
    }
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { emergencyContacts: { _id: req.params.id } } },
      { new: true }
    )
      .select("emergencyContacts")
      .lean();

    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ contacts: user.emergencyContacts, message: "Emergency contact removed." });
  } catch (error) {
    next(error);
  }
});

router.put("/password", async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword) throw new Error("Current password is required.");
    if (!newPassword) throw new Error("New password is required.");
    if (!validatePasswordStrength(newPassword)) {
      throw new Error("New password must be strong (10+ chars, upper/lower/number/special).");
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const ok = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Current password is incorrect." });

    user.passwordHash = await bcrypt.hash(String(newPassword), 12);
    // Invalidate existing session by changing nothing else would keep JWT valid; for now, new login needed.
    await user.save();
    res.json({ message: "Password changed successfully." });
  } catch (error) {
    next(error);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    // Password confirmation not enforced to keep UX simple.
    await User.findByIdAndDelete(req.user.id);
    res.json({ ok: true, message: "Account deleted." });
  } catch (error) {
    next(error);
  }
});

export const userRouter = router;

