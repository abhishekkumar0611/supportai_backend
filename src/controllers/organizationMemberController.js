import {
  getOrganizationMembers,
} from "../services/organizationMemberService.js";

export const getOrganizationMembersController = async (
  req,
  res,
  next
) => {
  try {
    const result = await getOrganizationMembers(
      req.user.id,
      req.params.organizationId,
      req.query
    );

    return res.status(200).json({
      success: true,
      message: "Organization members fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};