import React, { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { apiHelper } from "../../../services";

import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CInputGroup,
  CInputGroupText,
  CRow,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilCheckCircle } from "@coreui/icons";
import { setLogin } from "../../../redux/slice/userslice";

const OtpVerification = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef([]);

  // Get userId from navigation state
  const userId = location.state?.userId;

  useEffect(() => {
    // If no userId, redirect to login
    if (!userId) {
      toast.error("Invalid request. Please login again.");
      navigate("/login");
    }
  }, [userId, navigate]);

  // Timer countdown
  useEffect(() => {
    if (resendTimer > 0 && !canResend) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0 && !canResend) {
      setCanResend(true);
    }
  }, [resendTimer, canResend]);

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Focus next input
    if (element.value !== "" && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (!isNaN(pastedData)) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      // Focus last filled input or first empty
      const lastFilledIndex = Math.min(pastedData.length, 5);
      inputRefs.current[Math.min(pastedData.length, 5)]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join("");
    
    if (otpValue.length !== 6) {
      toast.error("Please enter complete 6-digit OTP");
      return;
    }

    if (!userId) {
      toast.error("User not found. Please login again.");
      navigate("/login");
      return;
    }

    setLoading(true);

    try {
      const requestBody = {
        userId: userId,
        otp: otpValue,
      };

      const { response, error } = await apiHelper(
        "POST",
        "auth/verify-otp",
        {},
        requestBody
      );

      console.log("OTP Verification API Response:", response);
      console.log("OTP Verification API Error:", error);

      if (response?.data?.status === true) {
        const token = response.data.data.token;
        const userData = response.data.data;

        console.log("Token:", token);

        const user = {
          userId: userData._id,
          email: userData.email,
          role: userData.role,
          isProfileCompleted: userData.isProfileCompleted,
          isVerified: userData.isVerified,
        };

        dispatch(
          setLogin({
            user: user,
            token: token,
          })
        );

        toast.success(response.data.message || "OTP verified successfully");
        navigate("/dashboard");
      } else {
        toast.error(response?.data?.message || error || "OTP verification failed.");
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
    handleVerifyOtp();
  };

  const handleResendOtp = async () => {
    if (!userId) {
      toast.error("User not found. Please login again.");
      navigate("/login");
      return;
    }

    try {
      const requestBody = {
        userId: userId,
      };

      const { response, error } = await apiHelper(
        "POST",
        "auth/resend-otp",
        {},
        requestBody
      );

      if (response?.data?.status === true) {
        toast.success("OTP resent successfully");
        // Reset timer
        setResendTimer(60);
        setCanResend(false);
      } else {
        toast.error(response?.data?.message || error || "Failed to resend OTP.");
      }
    } catch (err) {
      console.error("Resend OTP Error:", err);
      toast.error("Something went wrong. Please try again.");
    }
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

                    <h1>OTP Verification</h1>
                    <p className="text-medium-emphasis mb-4">
                      Please enter the 6-digit OTP sent to your email.
                    </p>

                    <div className="otp-input-container mb-4" onPaste={handlePaste}>
                      {otp.map((data, index) => (
                        <input
                          key={index}
                          ref={(el) => (inputRefs.current[index] = el)}
                          type="text"
                          maxLength="1"
                          className="otp-input"
                          value={data}
                          onChange={(e) => handleOtpChange(e.target, index)}
                          onKeyDown={(e) => handleKeyDown(e, index)}
                          onFocus={(e) => e.target.select()}
                        />
                      ))}
                    </div>

                    <CButton
                      color="cta"
                      className="px-4"
                      onClick={handleVerifyOtp}
                      disabled={loading}
                    >
                      {loading ? "Verifying..." : "Verify OTP"}
                    </CButton>

                    <div className="mt-4">
                      {!canResend ? (
                        <p className="text-medium-emphasis">
                          Resend OTP in {resendTimer} seconds
                        </p>
                      ) : (
                        <p className="text-medium-emphasis">
                          Didn't receive OTP?{" "}
                          <CButton
                            color="link"
                            className="p-0"
                            onClick={handleResendOtp}
                          >
                            Resend OTP
                          </CButton>
                        </p>
                      )}
                    </div>

                    <div className="mt-3">
                      <CButton
                        color="link"
                        className="p-0"
                        onClick={() => navigate("/login")}
                      >
                        Back to Login
                      </CButton>
                    </div>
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

export default OtpVerification;
