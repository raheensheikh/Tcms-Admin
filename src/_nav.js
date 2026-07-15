import React from "react";
import CIcon from "@coreui/icons-react";
import {
  cilBell,
  cilInfo,
  cilSpeedometer,
  cilSettings,
  cilGroup,
  cilVideo,
  cilUser,
  cilCode,
  cilNotes,
  cilWarning,
  cilLibrary,
} from "@coreui/icons";
import { CNavItem } from "@coreui/react";

const _nav = [
  {
    component: CNavItem,
    name: "Dashboard",
    to: "/dashboard",
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: "User Management",
  //   to: "/users",
  //   icon: <CIcon icon={cilGroup} customClassName="nav-icon" />,
  // },
  {
    component: CNavItem,
    name: "BCBA",
    to: "/bcba",
    icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: "Behavior Codes",
    to: "/behavior-codes",
    icon: <CIcon icon={cilCode} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: "Tutorials",
    to: "/tutorials",
    icon: <CIcon icon={cilVideo} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: "Resources",
    to: "/resources",
    icon: <CIcon icon={cilLibrary} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: "Subscriptions",
    to: "/subscriptions/custom",
    icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: "Content Management",
  //   to: "/faq",
  //   icon: <CIcon icon={cilInfo} customClassName="nav-icon" />,
  // },
  // {
  //   component: CNavItem,
  //   name: "Notifications",
  //   to: "/notifications",
  //   icon: <CIcon icon={cilBell} customClassName="nav-icon" />,
  // },
  // {
  //   component: CNavItem,
  //   name: "Tutorial Videos",
  //   to: "/tutorial-videos",
  //   icon: <CIcon icon={cilVideo} customClassName="nav-icon" />,
  // },
  {
    component: CNavItem,
    name: "Content Management",
    to: "/content-management",
    icon: <CIcon icon={cilSettings} customClassName="nav-icon" />,
  },
  // {
  //   component: CNavItem,
  //   name: "Dispute",
  //   to: "/dispute",
  //   icon: <CIcon icon={cilWarning} customClassName="nav-icon" />,
  // },
];

export default _nav;
