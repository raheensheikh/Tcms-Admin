import React from "react";
import {
  CDropdown,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
} from "@coreui/react";
import { cilLockLocked, cilAccountLogout, cilUser } from "@coreui/icons";
import CIcon from "@coreui/icons-react";
import { useSelector, useDispatch } from "react-redux";
import { setLogout } from "../../redux/slice/userslice";
import { persistor } from "../../redux";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AppHeaderDropdown = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);

  const handleLogout = () => {
    dispatch(setLogout());
    persistor.purge();
    toast.success("Logout successful");
    navigate("/login");
  };
  const handleChangePassword = () => {
    navigate("/change-password");
  };
  const handleProfile = () => {
    navigate("/profile");
  };
  return (
    <CDropdown variant="nav-item">
      <CDropdownToggle
        placement="bottom-end"
        className="py-0 pe-0"
        caret={false}
      >
        <CIcon icon={cilUser} size="xl" />
      </CDropdownToggle>
      <CDropdownMenu className="pt-0" placement="bottom-end">
        <CDropdownHeader className="bg-body-secondary fw-semibold my-2">
          {user?.email || "User"}
        </CDropdownHeader>
        {/* <CDropdownItem onClick={handleProfile}>
          <CIcon icon={cilUser} className="me-2" />
          Profile
        </CDropdownItem> */}
        <CDropdownItem onClick={handleChangePassword}>
          <CIcon icon={cilLockLocked} className="me-2" />
          Change Password
        </CDropdownItem>

        <CDropdownItem onClick={handleLogout}>
          <CIcon icon={cilAccountLogout} className="me-2" />
          Logout
        </CDropdownItem>
      </CDropdownMenu>
    </CDropdown>
  );
};

export default AppHeaderDropdown;
