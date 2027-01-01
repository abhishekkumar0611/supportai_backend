import { getUserOrganizations } from "../services/organizationService.js";
import { getOrganizationById } from "../services/organizationService.js";
import { updateOrganization as updateOrganizationService,   createOrganization as createOrganizationService,
 } from "../services/organizationService.js";



export const createOrganizationController = async (
  req,
  res,
  next
) => {
  try {
    const result = await createOrganizationService(
      req.user.id,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Organization created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrganizations = async (req, res, next) => {
  try {
    const organizations = await getUserOrganizations(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Organizations fetched successfully",
      data: {
        organizations,
        total: organizations.length,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getCurrentOrganization = async (req, res, next) => {
  try {
    const { organizationId } = req.params;

    const result = await getOrganizationById(
      req.user.id,
      organizationId
    );

    return res.status(200).json({
      success: true,
      message: "Organization fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const updateOrganizationController = async (req, res, next) => {
  try {
    const organization = await updateOrganizationService(
      req.user.id,
      req.params.organizationId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Organization updated successfully",
      data: {
        organization,
      },
    });
  } catch (error) {
    next(error);
  }
};