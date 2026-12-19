// Routes/contentRoutes.js
import express from "express";
import { verifyToken } from "../Middlewares/verifyJWT.js";
import { videoUpload, imageUpload, documentUpload } from "../Middlewares/upload.js";

import { getPublicBanner, getBanner, updateBannerVideo, getHeroTexts, addHeroText, updateHeroText, deleteHeroText, reorderHeroTexts } from "../Controllers/contentController.js";

import { getPublicGroupCompanies, getGroupCompanies, updateGroupCompaniesHeader, addPlant, updatePlant, deletePlant, addStat, updateStat, deleteStat } from "../Controllers/groupCompaniesController.js";

import { getPublicOurStrength, getOurStrength, updateOurStrengthHeader, addStrengthCard, updateStrengthCard, deleteStrengthCard, reorderStrengthCards } from "../Controllers/ourStrengthController.js";

import { getPublicLandingProducts, getLandingProducts, updateLandingProductsHeader, addProductDivision, updateProductDivision, deleteProductDivision, deleteDivisionImage, reorderProductDivisions } from "../Controllers/landingProductsController.js";

import { getPublicOurClients, getOurClients, updateOurClientsHeader, addClientLogos, deleteClientLogo, reorderClientLogos } from "../Controllers/ourClientController.js";

import { getPublicOurCulture, getOurCulture, updateOurCulture } from "../Controllers/ourCultureController.js";

import { getPublicCSR, getCSR, updateCSRContent, addCSRWorkArea, updateCSRWorkArea, deleteCSRWorkArea, addCSRImages, deleteCSRImage, reorderCSRWorkAreas } from "../Controllers/csrController.js";

import { getPublicTestimonials, getTestimonials, updateTestimonialsHeader, addTestimonial, updateTestimonial, deleteTestimonial, reorderTestimonials } from "../Controllers/testimonialController.js";

import { getPublicMediaCoverage, getMediaCoverage, updateMediaCoverageHeader, addMediaEntry, updateMediaEntry, deleteMediaEntry, reorderMediaEntries } from "../Controllers/mediaCoverageController.js";

import { getPublicOurCore, getOurCore, updateOurCoreHeader, addEquipment, updateEquipment, deleteEquipment, reorderEquipment } from "../Controllers/ourCoreController.js";

import { getPublicCategoryDetail, getCategoryDetail, updateCategorySettings, addHeroTextProducts, updateHeroTextProducts, deleteHeroTextProducts, addSubcategory, updateSubcategory, deleteSubcategory, addCategoryProduct, updateCategoryProduct, deleteCategoryProduct } from "../Controllers/commProductController.js"

import { getCareers, getPublicCareers, updateLifeSection, updateInfoSection, addJobOpening, updateJobOpening, deleteJobOpening, submitJobApplication, getJobApplications } from "../Controllers/careersController.js";

import { getOurStory, getPublicOurStory, updateOurStoryHeader, updateFoundingMember, updateManagementTeam, updateVisionMissionValue, addCoreValue, updateCoreValue,  deleteCoreValue, addCorePurpose, updateCorePurpose, deleteCorePurpose, addFuturePlan, updateFuturePlan, deleteFuturePlan, addTimelineMilestone, updateTimelineMilestone, deleteTimelineMilestone } from "../Controllers/ourStoryController.js";

import { getLeadership, getPublicLeadership, updateLeadershipHeader, addMainLeader, updateMainLeader, deleteMainLeader, updateCoreManagementHeader, addTeamMember, updateTeamMember, deleteTeamMember } from "../Controllers/leadershipController.js";

import { getEvents, getPublicEvents, updateEventsHeader, addEventImage, updateEventImage, deleteEventImage, bulkUploadEventImages } from "../Controllers/eventsController.js";

import { getCSRPage, getPublicCSRPage, updateCSRHeader, addCSRBannerImage, deleteCSRBannerImage, addCSRInitiative, updateCSRInitiative, deleteCSRInitiative, updateCSRClosingStatement } from "../Controllers/csrPageController.js";

import { getAchievements, getPublicAchievements, updateAchievementsHeader, addAchievementSlide, updateAchievementSlide, deleteAchievementSlide, updateCategorySectionTitle, addAchievementItem, updateAchievementItem, deleteAchievementItem } from "../Controllers/achievementsController.js";

import { getDashboardStats, getRecentActivity, getTrafficAnalytics, getContentBreakdown, logAdminActivity, trackPageView, getPopularPages } from "../Controllers/dashboardController.js";

import { submitContactForm, getContactSubmissions, deleteContactSubmission } from "../Controllers/contactController.js";

export const contentRoutes = express.Router();

//====================== Banner Video ===================================================================================
// Add public route 
contentRoutes.get("/banner/public", getPublicBanner);
contentRoutes.get("/banner", verifyToken, getBanner);
contentRoutes.put("/banner/video", verifyToken, videoUpload.single("video"), updateBannerVideo);
contentRoutes.get("/banner/texts", verifyToken, getHeroTexts);
contentRoutes.post("/banner/texts", verifyToken, addHeroText);
contentRoutes.put("/banner/texts/:id", verifyToken, updateHeroText);
contentRoutes.delete("/banner/texts/:id", verifyToken, deleteHeroText);
contentRoutes.put("/banner/texts-reorder", verifyToken, reorderHeroTexts);


//====================== Group Companies ================================================================================
// Add public route
contentRoutes.get("/group-companies/public", getPublicGroupCompanies);
contentRoutes.get("/group-companies", verifyToken, getGroupCompanies);
contentRoutes.put("/group-companies/header", verifyToken, updateGroupCompaniesHeader);
contentRoutes.post("/group-companies/plants", verifyToken, imageUpload.single("image"), addPlant);
contentRoutes.put("/group-companies/plants/:id", verifyToken, imageUpload.single("image"), updatePlant);
contentRoutes.delete("/group-companies/plants/:id", verifyToken, deletePlant);
contentRoutes.post("/group-companies/stats", verifyToken, imageUpload.single("icon"), addStat);
contentRoutes.put("/group-companies/stats/:id", verifyToken, imageUpload.single("icon"), updateStat);
contentRoutes.delete("/group-companies/stats/:id", verifyToken, deleteStat);

// ==================== OUR STRENGTH ROUTES =============================================================================
//public
contentRoutes.get("/our-strength/public", getPublicOurStrength);
contentRoutes.get("/our-strength", verifyToken, getOurStrength);
contentRoutes.put("/our-strength/header", verifyToken, updateOurStrengthHeader);
contentRoutes.post("/our-strength/cards", verifyToken, imageUpload.single("image"), addStrengthCard);
contentRoutes.put("/our-strength/cards/:id", verifyToken, imageUpload.single("image"), updateStrengthCard);
contentRoutes.delete("/our-strength/cards/:id", verifyToken, deleteStrengthCard);
contentRoutes.put("/our-strength/cards-reorder", verifyToken, reorderStrengthCards);

// ==================== LANDING PRODUCTS ROUTES =========================================================================
//public
contentRoutes.get("/landing-products/public", getPublicLandingProducts);
contentRoutes.get("/landing-products", verifyToken, getLandingProducts);
contentRoutes.put("/landing-products/header", verifyToken, updateLandingProductsHeader);
contentRoutes.post("/landing-products/divisions", verifyToken, imageUpload.array("images", 10), addProductDivision);
contentRoutes.put("/landing-products/divisions/:id", verifyToken, imageUpload.array("images", 10), updateProductDivision);
contentRoutes.delete("/landing-products/divisions/:id", verifyToken, deleteProductDivision);
contentRoutes.delete("/landing-products/divisions/:divisionId/images/:imageId", verifyToken, deleteDivisionImage);
contentRoutes.put("/landing-products/divisions-reorder", verifyToken, reorderProductDivisions);

// ==================== OUR CLIENTS ROUTES ===============================================================================
//public
contentRoutes.get("/our-clients/public", getPublicOurClients);
contentRoutes.get("/our-clients", verifyToken, getOurClients);
contentRoutes.put("/our-clients/header", verifyToken, imageUpload.single("backgroundImage"), updateOurClientsHeader);
contentRoutes.post("/our-clients/logos", verifyToken, imageUpload.array("logos", 20), addClientLogos);
contentRoutes.delete("/our-clients/logos/:id", verifyToken, deleteClientLogo);
contentRoutes.put("/our-clients/logos-reorder", verifyToken, reorderClientLogos);

// ==================== OUR CULTURE ROUTES ===============================================================================
//public
contentRoutes.get("/our-culture/public", getPublicOurCulture);
contentRoutes.get("/our-culture", verifyToken, getOurCulture);
contentRoutes.put("/our-culture", verifyToken, imageUpload.single("image"), updateOurCulture);

// ==================== CSR ROUTES =======================================================================================
//public
contentRoutes.get("/csr/public", getPublicCSR);
contentRoutes.get("/csr", verifyToken, getCSR);
contentRoutes.put("/csr/content", verifyToken, updateCSRContent);
contentRoutes.post("/csr/work-areas", verifyToken, addCSRWorkArea);
contentRoutes.put("/csr/work-areas/:id", verifyToken, updateCSRWorkArea);
contentRoutes.delete("/csr/work-areas/:id", verifyToken, deleteCSRWorkArea);
contentRoutes.put("/csr/work-areas-reorder", verifyToken, reorderCSRWorkAreas);
contentRoutes.post("/csr/images", verifyToken, imageUpload.array("images", 6), addCSRImages);
contentRoutes.delete("/csr/images/:id", verifyToken, deleteCSRImage);

// ==================== TESTIMONIALS ROUTES ==============================================================================
//public
contentRoutes.get("/testimonials/public", getPublicTestimonials);
contentRoutes.get("/testimonials", verifyToken, getTestimonials);
contentRoutes.put("/testimonials/header", verifyToken, updateTestimonialsHeader);
contentRoutes.post("/testimonials", verifyToken, addTestimonial);
contentRoutes.put("/testimonials/:id", verifyToken, updateTestimonial);
contentRoutes.delete("/testimonials/:id", verifyToken, deleteTestimonial);
contentRoutes.put("/testimonials-reorder", verifyToken, reorderTestimonials);

// ==================== MEDIA COVERAGE ROUTES ============================================================================
//public
contentRoutes.get("/media-coverage/public", getPublicMediaCoverage);
contentRoutes.get("/media-coverage", verifyToken, getMediaCoverage);
contentRoutes.put("/media-coverage/header", verifyToken, updateMediaCoverageHeader);
contentRoutes.post("/media-coverage/entries", verifyToken, imageUpload.array("images", 5), addMediaEntry);
contentRoutes.put("/media-coverage/entries/:id", verifyToken, imageUpload.array("images", 5), updateMediaEntry);
contentRoutes.delete("/media-coverage/entries/:id", verifyToken, deleteMediaEntry);
contentRoutes.put("/media-coverage/entries-reorder", verifyToken, reorderMediaEntries);

// ==================== OUR CORE ROUTES ==================================================================================
contentRoutes.get("/our-core/public", getPublicOurCore);
contentRoutes.get("/our-core", verifyToken, getOurCore);
contentRoutes.put("/our-core/header", verifyToken, updateOurCoreHeader);
contentRoutes.post("/our-core/equipment", verifyToken, imageUpload.single("image"), addEquipment);
contentRoutes.put("/our-core/equipment/:id", verifyToken, imageUpload.single("image"), updateEquipment);
contentRoutes.delete("/our-core/equipment/:id", verifyToken, deleteEquipment);
contentRoutes.put("/our-core/equipment-reorder", verifyToken, reorderEquipment);

// ==================== PRODUCT CATEGORY DETAIL ROUTES ===================================================================
//public route
contentRoutes.get("/products/category-detail/:categoryId/public", getPublicCategoryDetail);
// Main data fetch
contentRoutes.get("/products/category-detail/:categoryId", verifyToken, getCategoryDetail);
// Page Settings (Banner + Section Heading + CTA)
contentRoutes.put("/products/category-detail/:categoryId/settings", verifyToken, imageUpload.single("bannerImage"), updateCategorySettings);
// Hero Texts
contentRoutes.post("/products/category-detail/:categoryId/hero-texts", verifyToken, addHeroTextProducts);
contentRoutes.put("/products/category-detail/:categoryId/hero-texts/:textId", verifyToken, updateHeroTextProducts);
contentRoutes.delete("/products/category-detail/:categoryId/hero-texts/:textId", verifyToken, deleteHeroTextProducts);
// Subcategories
contentRoutes.post("/products/category-detail/:categoryId/subcategories", verifyToken, addSubcategory);
contentRoutes.put("/products/category-detail/:categoryId/subcategories/:subcategoryId", verifyToken, updateSubcategory);
contentRoutes.delete("/products/category-detail/:categoryId/subcategories/:subcategoryId", verifyToken, deleteSubcategory);
// Subcategory Products
contentRoutes.post("/products/category-detail/:categoryId/products", verifyToken, imageUpload.single("image"), addCategoryProduct);
contentRoutes.put("/products/category-detail/:categoryId/products/:productId", verifyToken, imageUpload.single("image"), updateCategoryProduct);
contentRoutes.delete("/products/category-detail/:categoryId/products/:productId", verifyToken, deleteCategoryProduct);


// ==================== CAREERS ROUTES ================================================================================================================
contentRoutes.get("/careers/public", getPublicCareers);
contentRoutes.post("/careers/applications", documentUpload.single("resume"), submitJobApplication);
// Admin routes (protected)
contentRoutes.get("/careers", verifyToken, getCareers);
contentRoutes.put("/careers/life-section", verifyToken, imageUpload.single("image"), updateLifeSection);
contentRoutes.put("/careers/info-section", verifyToken, updateInfoSection);
contentRoutes.post("/careers/openings", verifyToken, addJobOpening);
contentRoutes.put("/careers/openings/:id", verifyToken, updateJobOpening);
contentRoutes.delete("/careers/openings/:id", verifyToken, deleteJobOpening);
contentRoutes.get("/careers/applications",verifyToken, getJobApplications); 

// ====================  Our Story ROUTES ================================================================================================================
// Public route
contentRoutes.get("/our-story/public", getPublicOurStory);
// Admin routes
contentRoutes.get("/our-story", verifyToken, getOurStory);
contentRoutes.put("/our-story/header", verifyToken, updateOurStoryHeader);
contentRoutes.put("/our-story/founding-member", verifyToken, imageUpload.single("image"), updateFoundingMember);
contentRoutes.put("/our-story/management-team", verifyToken, imageUpload.single("image"), updateManagementTeam);
contentRoutes.put("/our-story/vision-mission/:id", verifyToken, updateVisionMissionValue);
// Core Values
contentRoutes.post("/our-story/core-values", verifyToken, addCoreValue);
contentRoutes.put("/our-story/core-values/:id", verifyToken, updateCoreValue);
contentRoutes.delete("/our-story/core-values/:id", verifyToken, deleteCoreValue);
// Core Purpose
contentRoutes.post("/our-story/core-purpose", verifyToken, addCorePurpose);
contentRoutes.put("/our-story/core-purpose/:id", verifyToken, updateCorePurpose);
contentRoutes.delete("/our-story/core-purpose/:id", verifyToken, deleteCorePurpose);
// Future Plans
contentRoutes.post("/our-story/future-plans", verifyToken, imageUpload.single("gif"), addFuturePlan);
contentRoutes.put("/our-story/future-plans/:id", verifyToken, imageUpload.single("gif"), updateFuturePlan);
contentRoutes.delete("/our-story/future-plans/:id", verifyToken, deleteFuturePlan);
// Timeline
contentRoutes.post("/our-story/timeline", verifyToken, addTimelineMilestone);
contentRoutes.put("/our-story/timeline/:id", verifyToken, updateTimelineMilestone);
contentRoutes.delete("/our-story/timeline/:id", verifyToken, deleteTimelineMilestone);


// ====================  Leadership ROUTES ================================================================================================================
// Public route
contentRoutes.get("/leadership/public", getPublicLeadership);
// Admin routes
contentRoutes.get("/leadership", verifyToken, getLeadership);
contentRoutes.put("/leadership/header", verifyToken, updateLeadershipHeader);
// Main Leaders
contentRoutes.post("/leadership/main-leaders", verifyToken, imageUpload.single("image"), addMainLeader);
contentRoutes.put("/leadership/main-leaders/:id", verifyToken, imageUpload.single("image"), updateMainLeader);
contentRoutes.delete("/leadership/main-leaders/:id", verifyToken, deleteMainLeader);
// Core Management
contentRoutes.put("/leadership/core-management/header", verifyToken, updateCoreManagementHeader);
contentRoutes.post("/leadership/core-management/team", verifyToken, imageUpload.single("image"), addTeamMember);
contentRoutes.put("/leadership/core-management/team/:id", verifyToken, imageUpload.single("image"), updateTeamMember);
contentRoutes.delete("/leadership/core-management/team/:id", verifyToken, deleteTeamMember);

// ====================  Events ROUTES ================================================================================================================
// Public route
contentRoutes.get("/events/public", getPublicEvents);
// Admin routes
contentRoutes.get("/events", verifyToken, getEvents);
contentRoutes.put("/events/header", verifyToken, updateEventsHeader);
contentRoutes.post("/events/gallery", verifyToken, imageUpload.single("image"), addEventImage);
contentRoutes.put("/events/gallery/:id", verifyToken, imageUpload.single("image"), updateEventImage);
contentRoutes.delete("/events/gallery/:id", verifyToken, deleteEventImage);
contentRoutes.post("/events/gallery/bulk", verifyToken, imageUpload.array("images", 20), bulkUploadEventImages);

// ====================  CSR ROUTES ================================================================================================================
// Public route
contentRoutes.get("/csr-page/public", getPublicCSRPage);
// Admin routes
contentRoutes.get("/csr-page", verifyToken, getCSRPage);
contentRoutes.put("/csr-page/header", verifyToken, updateCSRHeader);
// Banner Images
contentRoutes.post("/csr-page/banner", verifyToken, imageUpload.single("image"), addCSRBannerImage);
contentRoutes.delete("/csr-page/banner/:id", verifyToken, deleteCSRBannerImage);
// Initiatives
contentRoutes.post("/csr-page/initiatives", verifyToken, imageUpload.single("image"), addCSRInitiative);
contentRoutes.put("/csr-page/initiatives/:id", verifyToken, imageUpload.single("image"), updateCSRInitiative);
contentRoutes.delete("/csr-page/initiatives/:id", verifyToken, deleteCSRInitiative);
// Closing Statement
contentRoutes.put("/csr-page/closing-statement", verifyToken, updateCSRClosingStatement);


// ====================  AWARDS ROUTES ================================================================================================================
// Public route
contentRoutes.get("/achievements/public", getPublicAchievements);
// Admin routes
contentRoutes.get("/achievements", verifyToken, getAchievements);
contentRoutes.put("/achievements/header", verifyToken, updateAchievementsHeader);
// Slides
contentRoutes.post("/achievements/slides", verifyToken, imageUpload.single("image"), addAchievementSlide);
contentRoutes.put("/achievements/slides/:id", verifyToken, imageUpload.single("image"), updateAchievementSlide);
contentRoutes.delete("/achievements/slides/:id", verifyToken, deleteAchievementSlide);
// Category section titles
contentRoutes.put("/achievements/categories/:id", verifyToken, updateCategorySectionTitle);
// Items
contentRoutes.post("/achievements/items", verifyToken, imageUpload.single("image"), addAchievementItem);
contentRoutes.put("/achievements/items/:id", verifyToken, imageUpload.single("image"), updateAchievementItem);
contentRoutes.delete("/achievements/items/:id", verifyToken, deleteAchievementItem);


// ==================== DASHBOARD & ANALYTICS ROUTES ==================================================================================
// Dashboard routes (admin only)
contentRoutes.get("/dashboard/stats", verifyToken, getDashboardStats);
contentRoutes.get("/dashboard/recent-activity", verifyToken, getRecentActivity);
contentRoutes.get("/dashboard/traffic", verifyToken, getTrafficAnalytics);
contentRoutes.get("/dashboard/content-breakdown", verifyToken, getContentBreakdown);
contentRoutes.get("/dashboard/popular-pages", verifyToken, getPopularPages);
// Activity logging (internal use)
contentRoutes.post("/dashboard/log-activity", verifyToken, logAdminActivity);
// Public tracking endpoint (for website)
contentRoutes.post("/analytics/track", trackPageView);


// ==================== CONTACT ROUTES ====================
// public Routes
contentRoutes.post("/contact", submitContactForm);  
// admin only
contentRoutes.get("/contact/submissions", verifyToken, getContactSubmissions);  
contentRoutes.delete("/contact/submissions/:id", verifyToken, deleteContactSubmission);  

