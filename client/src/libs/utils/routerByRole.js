import { ROLE } from '@/constant/ROLES';
import { ROUTER_FE } from '@/constant/ROUTER_FE';

export const isRouterByRole = (role) => {
  switch (role) {
    case ROLE.ADMIN:
      return ROUTER_FE.ADMIN_DASHBOARD;
    case ROLE.LEARNER:
      return ROUTER_FE.DASHBOARD;
    case ROLE.CONTENT:
      return ROUTER_FE.CONTENT_DASHBOARD;
    case ROLE.SUPPORT:
      return ROUTER_FE.SUPPORT_DASHBOARD;
    default:
      return ROUTER_FE.NOT_FOUND;
  }
};
