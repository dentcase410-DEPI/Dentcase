import { ROLES } from "../constants/roles";

export function homePathFor(role) {
  switch (role) {
    case ROLES.ADMIN:
      return "/admin";
    case ROLES.STUDENT:
      return "/student";
    case ROLES.DOCTOR:
      return "/doctor";
    case ROLES.PATIENT:
      return "/patient/my-booking";
    default:
      return "/login";
  }
}