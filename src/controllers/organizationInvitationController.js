import {
  inviteOrganizationMember,
} from "../services/organizationInvitationService.js";

import {
  acceptOrganizationInvitation,rejectOrganizationInvitation,revokeOrganizationInvitation, listOrganizationInvitations
} from "../services/organizationInvitationService.js";

export const inviteMemberController = async (
  req,
  res,
  next
) => {
  try {
    const invitation = await inviteOrganizationMember(
      req.user.id,
      req.params.organizationId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Invitation created successfully",
      data: {
        invitation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const acceptInvitationController = async (
  req,
  res,
  next
) => {
  try {
    const { token } = req.body;

    const result = await acceptOrganizationInvitation(
      req.user.id,
      token
    );

    return res.status(200).json({
      success: true,
      message: "Invitation accepted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const rejectInvitationController = async (req, res, next) => {
  try {
    const result = await rejectOrganizationInvitation(
      req.user.id,
      req.body.token
    );

    return res.status(200).json({
      success: true,
      message: "Invitation rejected successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const listInvitationsController = async (req, res, next) => {
  try {
    const result = await listOrganizationInvitations(
      req.user.id,
      req.params.organizationId,
      res.locals.validated.query
    );

    return res.status(200).json({
      success: true,
      message: "Invitations fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const revokeInvitationController = async (req, res, next) => {
  try {
    const result = await revokeOrganizationInvitation(
      req.user.id,
      req.params.organizationId,
      req.params.invitationId
    );

    return res.status(200).json({
      success: true,
      message: "Invitation revoked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};