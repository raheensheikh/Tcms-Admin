import { element } from "prop-types";
import React from "react";

const Dashboard = React.lazy(() => import("./views/dashboard/Dashboard"));
const Users = React.lazy(() => import("./views/users/Users"));
const UserProfile = React.lazy(() => import("./views/users/UserProfile"));
const Settings = React.lazy(() => import("./views/settings/Settings"));
const ChangePassword = React.lazy(
  () => import("./views/change-password/ChangePassword"),
);
const FAQ = React.lazy(() => import("./views/faq/FAQ"));
const Notifications = React.lazy(
  () => import("./views/notifications/Notifications"),
);
const Profile = React.lazy(() => import("./views/profile/Profile"));
const EditProfile = React.lazy(() => import("./views/profile/EditProfile"));
const TutorialVideos = React.lazy(
  () => import("./views/tutorial-videos/TutorialVideos"),
);
const Login = React.lazy(() => import("./views/pages/login/Login"));
const OtpVerification = React.lazy(
  () => import("./views/pages/otp-verification/OtpVerification"),
);
const Bcba = React.lazy(() => import("./views/bcba/Bcba"));
const BcbaProfile = React.lazy(() => import("./views/bcba/BcbaProfile"));
const BehaviorCodes = React.lazy(
  () => import("./views/behavior-codes/BehaviorCodes"),
);
const BehaviorCodeProfile = React.lazy(
  () => import("./views/behavior-codes/BehaviorCodeProfile"),
);
const Dispute = React.lazy(() => import("./views/dispute/Dispute"));
const Tutorials = React.lazy(() => import("./views/tutorials/Tutorials"));
const Resources = React.lazy(() => import("./views/resources/Resources"));
const ResourceProfile = React.lazy(
  () => import("./views/resources/ResourceProfile"),
);
const CustomSubscription = React.lazy(
  () => import("./views/subscriptions/CustomSubscription"),
);
const routes = [
  { path: "/", exact: true, name: "Home" },
  { path: "/login", name: "Login", element: Login },
  { path: "/dashboard", name: "Dashboard", element: Dashboard },
  { path: "/users", name: "Users", element: Users },
  { path: "/users/:id", name: "User Profile", element: UserProfile },
  { path: "/faq", name: "FAQ", element: FAQ },
  { path: "/notifications", name: "Notifications", element: Notifications },
  {
    path: "/change-password",
    name: "Change Password",
    element: ChangePassword,
  },
  {
    path: "/content-management",
    name: "Content Management",
    element: Settings,
  },
  { path: "/profile", name: "Profile", element: Profile },
  { path: "/edit-profile", name: "Edit Profile", element: EditProfile },
  {
    path: "/tutorial-videos",
    name: "Tutorial Videos",
    element: TutorialVideos,
  },
  {
    path: "/otp-verification",
    name: "OTP Verification",
    element: OtpVerification,
  },
  { path: "/bcba", name: "BCBA", element: Bcba },
  { path: "/bcba/profile", name: "BCBA Profile", element: BcbaProfile },
  { path: "/behavior-codes", name: "Behavior Codes", element: BehaviorCodes },
  {
    path: "/behavior-codes/profile",
    name: "Behavior Code Profile",
    element: BehaviorCodeProfile,
  },
  { path: "/tutorials", name: "Tutorials", element: Tutorials },
  { path: "/resources", name: "Resources", element: Resources },
  {
    path: "/resources/profile/:id",
    name: "Resource Profile",
    element: ResourceProfile,
  },
  {
    path: "/subscriptions/custom",
    name: "Custom Subscription",
    element: CustomSubscription,
  },
  { path: "/dispute", name: "Dispute", element: Dispute },
];

export default routes;
