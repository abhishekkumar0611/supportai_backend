import {
  getOrganizationMembers,updateMemberRoleService,removeMemberService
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



export const updateMemberRole = async (req, res, next) => {
  try {
    const { organizationId, memberId } = req.params;
    const { role } = req.body;

    const member = await updateMemberRoleService({
      organizationId,
      memberId,
      requesterId: req.user.id,
      role,
    });

    return res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
};


export const removeMember = async (req, res, next) => {
  try {
    const member = await removeMemberService({
      organizationId: req.params.organizationId,
      memberId: req.params.memberId,
      requesterId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
};