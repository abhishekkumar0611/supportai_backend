
import * as authService from "../services/authService.js";
const COOKIE_NAME = "supportai_refresh";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api/v1/auth",
  maxAge:
    Number(process.env.REFRESH_TOKEN_EXPIRES_IN_DAYS || 7) *
    24 * 60 * 60 * 1000,
});

const setRefreshCookie = (res, token) => {
  res.cookie(COOKIE_NAME, token, cookieOptions());
};

const clearRefreshCookie = (res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
  });
};

// REGISTER
export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);

    setRefreshCookie(res, result.refreshToken);

    res.status(201).json({
      success: true,
      message: "Organization and account created successfully",
      data: {
        user: result.user,
        organization: result.organization,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// REFRESH
export const refresh = async (req, res, next) => {
  try {
    const result = await authService.refreshAccessToken(
      req.cookies[COOKIE_NAME]
    );

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Access token refreshed",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
};

//Profile
import { getCurrentUser } from "../services/authService.js";

export const getMe = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          status: user.status,
          createdAt: user.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
// LOGOUT
export const logout = async (req, res, next) => {
  try {
    await authService.logoutUser(req.cookies[COOKIE_NAME]);

    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};