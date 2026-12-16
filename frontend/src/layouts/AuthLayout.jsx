import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";

import { Capacitor } from "@capacitor/core";
import { SocialLogin } from "@capgo/capacitor-social-login";

import { homePath } from "../config/features";
import { useAuth } from "../context/AuthContext";
import SplashLoader from "../shared/components/SplashLoader";

const GOOGLE_SCRIPT_URL = "https://accounts.google.com/gsi/client";
const GOOGLE_BUTTON_SIZE = 60;

const GOOGLE_WEB_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

function setCircleState(className, on) {
  document
    .getElementById("google-signin-button")
    ?.classList.toggle(className, on);
}

export default function AuthLayout() {
  const { user, googleLogin } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const isNativeAndroid = Capacitor.getPlatform() === "android";

  const locationRef = useRef(location);
  const navigateRef = useRef(navigate);
  const googleLoginRef = useRef(googleLogin);

  const buttonHostRef = useRef(null);
  const initializedRef = useRef(false);

  const [googleError, setGoogleError] = useState("");
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  const [nativeGoogleReady, setNativeGoogleReady] = useState(false);

  const effectiveGoogleError =
    googleError ||
    (!GOOGLE_WEB_CLIENT_ID ? "Google login is currently unavailable." : "");

  useLayoutEffect(() => {
    locationRef.current = location;
    navigateRef.current = navigate;
    googleLoginRef.current = googleLogin;
  }, [location, navigate, googleLogin]);

  // Initialize native Google login on Android.
  useEffect(() => {
    if (!isNativeAndroid) return undefined;

    let cancelled = false;

    async function initializeNativeGoogle() {
      try {
        await SocialLogin.initialize({
          google: {
            webClientId: GOOGLE_WEB_CLIENT_ID,
            mode: "online",
          },
        });

        if (!cancelled) {
          setNativeGoogleReady(true);
          setGoogleError("");
        }
      } catch (error) {
        console.error("Native Google initialization failed:", error);

        if (!cancelled) {
          setGoogleError(
            error?.message || "Unable to initialize Google sign-in.",
          );
        }
      }
    }

    // The "unavailable" message is derived above (effectiveGoogleError), so no
    // state needs to be set here.
    if (!GOOGLE_WEB_CLIENT_ID) return undefined;

    initializeNativeGoogle();

    return () => {
      cancelled = true;
    };
  }, [isNativeAndroid]);

  // Native Android Google login handler.
  const handleNativeGoogleLogin = useCallback(async () => {
    if (!nativeGoogleReady || googleSubmitting) return;

    setGoogleSubmitting(true);
    setGoogleError("");

    try {
      const response = await SocialLogin.login({
        provider: "google",
        options: {},
      });

      const idToken = response?.result?.idToken;

      if (!idToken) {
        throw new Error("Google did not return a valid ID token.");
      }

      await googleLoginRef.current(idToken);

      const currentLocation = locationRef.current;

      const destination =
        currentLocation.pathname === "/login"
          ? (currentLocation.state?.from ?? homePath())
          : homePath();

      navigateRef.current(destination, { replace: true });
    } catch (error) {
      console.error("Native Google login failed:", error);

      setGoogleError(
        error?.message || "Google sign-in failed. Please try again.",
      );
    } finally {
      setGoogleSubmitting(false);
    }
  }, [nativeGoogleReady, googleSubmitting]);

  // Existing Google Identity Services flow for the website.
  useEffect(() => {
    if (isNativeAndroid || !GOOGLE_WEB_CLIENT_ID) {
      return undefined;
    }

    let cancelled = false;
    let script = null;
    let createdScript = false;

    const buttonHost = buttonHostRef.current;

    if (!buttonHost) return undefined;

    const handleCredential = async (response) => {
      if (!response?.credential) {
        setGoogleError(
          "Google did not return a valid credential. Please try again.",
        );
        return;
      }

      setGoogleSubmitting(true);
      setGoogleError("");

      try {
        await googleLoginRef.current(response.credential);

        const currentLocation = locationRef.current;

        const destination =
          currentLocation.pathname === "/login"
            ? (currentLocation.state?.from ?? homePath())
            : homePath();

        navigateRef.current(destination, { replace: true });
      } catch (error) {
        setGoogleError(
          error?.message || "Google sign-in failed. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setGoogleSubmitting(false);
        }
      }
    };

    const initializeGoogle = () => {
      if (cancelled || initializedRef.current || !window.google?.accounts?.id) {
        return;
      }

      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_WEB_CLIENT_ID,
          callback: handleCredential,
          auto_select: false,
        });

        window.google.accounts.id.renderButton(buttonHost, {
          type: "icon",
          theme: "filled_black",
          size: "large",
          shape: "circle",
        });

        initializedRef.current = true;
        setGoogleReady(true);
        setGoogleError("");
      } catch (error) {
        console.error("Google sign-in initialization failed:", error);
        setGoogleError("Unable to initialize Google sign-in.");
      }
    };

    const onScriptLoad = () => {
      if (script) script.dataset.loaded = "true";
      initializeGoogle();
    };

    const onScriptError = () => {
      if (!cancelled) {
        setGoogleError("Unable to load Google sign-in. Please try again.");
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else {
      script = document.querySelector(`script[src="${GOOGLE_SCRIPT_URL}"]`);

      if (!script) {
        script = document.createElement("script");
        script.src = GOOGLE_SCRIPT_URL;
        script.async = true;
        script.defer = true;
        createdScript = true;
      }

      script.addEventListener("load", onScriptLoad);
      script.addEventListener("error", onScriptError);

      if (createdScript) {
        document.head.appendChild(script);
      } else if (script.dataset.loaded === "true") {
        initializeGoogle();
      }
    }

    return () => {
      cancelled = true;

      script?.removeEventListener("load", onScriptLoad);
      script?.removeEventListener("error", onScriptError);

      buttonHost.replaceChildren();
      initializedRef.current = false;
    };
  }, [isNativeAndroid]);

  // Position Google's invisible iframe over the visible web button.
  useLayoutEffect(() => {
    if (isNativeAndroid) return undefined;

    const host = buttonHostRef.current;

    if (!host) return undefined;

    let animationFrame = 0;
    let observedPlaceholder = null;

    const hideHost = () => {
      host.style.visibility = "hidden";
      host.style.pointerEvents = "none";
    };

    const resizeObserver = new ResizeObserver(schedulePosition);

    function positionHost() {
      const placeholder = document.getElementById("google-signin-button");

      if (observedPlaceholder && observedPlaceholder !== placeholder) {
        resizeObserver.unobserve(observedPlaceholder);
        observedPlaceholder = null;
      }

      if (!placeholder || !googleReady || user !== null) {
        hideHost();
        return;
      }

      if (observedPlaceholder !== placeholder) {
        observedPlaceholder = placeholder;
        resizeObserver.observe(placeholder);
      }

      const rect = placeholder.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        hideHost();
        return;
      }

      host.style.left = `${
        rect.left + (rect.width - GOOGLE_BUTTON_SIZE) / 2
      }px`;

      host.style.top = `${rect.top + (rect.height - GOOGLE_BUTTON_SIZE) / 2}px`;

      host.style.visibility = "visible";
      host.style.pointerEvents = googleSubmitting ? "none" : "auto";
    }

    function schedulePosition() {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(positionHost);
    }

    hideHost();
    positionHost();

    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, true);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();

      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("scroll", schedulePosition, true);
    };
  }, [isNativeAndroid, location.pathname, googleReady, googleSubmitting, user]);

  if (user) {
    return <Navigate to={homePath()} replace />;
  }

  const googleAvailable = isNativeAndroid ? nativeGoogleReady : googleReady;

  return (
    <>
      {user === undefined ? (
        <SplashLoader label="Checking your session…" />
      ) : (
        <Outlet
          context={{
            googleError: effectiveGoogleError,
            googleSubmitting,
            googleAvailable,
            isNativeAndroid,
            handleNativeGoogleLogin,
          }}
        />
      )}

      {!isNativeAndroid && (
        <div
          ref={buttonHostRef}
          className="as-google-host"
          title="Continue with Google"
          onMouseEnter={() => setCircleState("as-hover", true)}
          onMouseLeave={() => setCircleState("as-hover", false)}
          onFocus={() => setCircleState("as-focus", true)}
          onBlur={() => setCircleState("as-focus", false)}
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: `${GOOGLE_BUTTON_SIZE}px`,
            height: `${GOOGLE_BUTTON_SIZE}px`,
            zIndex: 1000,
            overflow: "hidden",
            visibility: "hidden",
            pointerEvents: "none",
          }}
        />
      )}
    </>
  );
}
