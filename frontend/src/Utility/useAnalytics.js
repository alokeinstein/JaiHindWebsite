import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const getSessionId = () => {
    let sessionId = sessionStorage.getItem("analytics_session_id");
    if (!sessionId) {
        sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        sessionStorage.setItem("analytics_session_id", sessionId);
    }
    return sessionId;
};

export const usePageTracking = () => {
    const location = useLocation();

    useEffect(() => {
        const controller = new AbortController();

        const trackPageView = async () => {
            try {
                await fetch(`${BASE_URL}/api/v1/content/analytics/track`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        pagePath: location.pathname,
                        pageTitle: document.title,
                        referrer: document.referrer,
                        sessionId: getSessionId(),
                    }),
                    signal: controller.signal,
                });
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.log("Analytics tracking failed:", error);
                }
            }
        };

        trackPageView();
        return () => controller.abort();
    }, [location.pathname]);
};