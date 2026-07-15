import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { loginUser } from "../../../services";
import { setLogin } from "../../../redux/slice/userslice";

import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilLockLocked, cilUser } from "@coreui/icons";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSignin = async () => {
    console.log("handleSignin called");
    if (!email.trim()) {
      toast.error("Please enter email");
      return;
    }

    if (!password.trim()) {
      toast.error("Please enter password");
      return;
    }

    setLoading(true);

    try {
      console.log("Calling login API...");
      
      const requestBody = { 
        email, 
        password
      };
      
      const { response, error } = await loginUser(requestBody);

      console.log("Login API Response:", response);
      console.log("Login API Error:", error);

      if (response?.data?.status === true) {
        // Login successful, store token and user data
        const token = response.data.data.token;
        const user = response.data.data;
        
        // Store in Redux
        dispatch(setLogin({ user, token }));
        
        toast.success(response.data.message || "Login successful!");
        navigate("/dashboard");
      } else {
        toast.error(response?.data?.message || error || "Login failed.");
      }
    } catch (err) {
      console.error("Catch Error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSignin();
  };

  return (
    <div className="loginPage min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={8}>
            <CCardGroup>
              <CCard className="loginCard p-4">
                <CCardBody>
                  <CForm onSubmit={handleSubmit}>
                    <img
                      src="/assets/images/Logo.png"
                      width={200}
                      height={80}
                      alt="Logo"
                    />

                    <h1>Login</h1>

                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        placeholder="Email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleSignin()
                        }
                      />
                    </CInputGroup>

                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder="Password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleSignin()
                        }
                      />
                    </CInputGroup>

                    <CButton
                      color="cta"
                      className="px-4"
                      onClick={handleSignin}
                      disabled={loading}
                    >
                      {loading ? "Logging in..." : "Login"}
                    </CButton>
                  </CForm>
                </CCardBody>
              </CCard>
            </CCardGroup>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  );
};

export default Login;
