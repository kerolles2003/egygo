import { sendAdminNotification } from "../utils/mailer.js";

/**
 * Notification Service - Business logic for notifications
 */
class NotificationService {
  /**
   * Get admin emails from environment
   */
  getAdminEmails() {
    const emails = process.env.ADMIN_EMAILS || "";
    return emails
      .split(",")
      .map((email) => email.trim())
      .filter(Boolean);
  }

  /**
   * Notify admins about new guide application
   */
  async notifyAdminNewGuideApplication(guide, user) {
    const adminEmails = this.getAdminEmails();

    if (adminEmails.length === 0) {
      console.log("No admin emails configured");
      return;
    }

    const subject = "New Guide Application - LocalGuide";
    const message = `A new guide application has been submitted by ${user.name} (${user.email})`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Guide Application</h2>
        <p>A new guide application has been submitted and requires your review.</p>
        <h3>Guide Details:</h3>
        <ul>
          <li><strong>Name:</strong> ${user.name}</li>
          <li><strong>Email:</strong> ${user.email}</li>
          <li><strong>Phone:</strong> ${user.phone || "N/A"}</li>
          <li><strong>Languages:</strong> ${guide.languages.join(", ")}</li>
          <li><strong>Price per Hour:</strong> $${guide.pricePerHour}</li>
          <li><strong>Licensed:</strong> ${guide.isLicensed ? "Yes" : "No"}</li>
        </ul>
        <p><a href="${process.env.FRONTEND_URL}/admin/guides/${
      guide._id
    }">Review Application</a></p>
      </div>
    `;

    try {
      await sendAdminNotification(adminEmails, subject, message, html);
      console.log("Admin notification sent for new guide application");
    } catch (error) {
      console.error("Failed to send admin notification:", error);
    }
  }

  /**
   * Notify admins about document upload (especially tourism card)
   */
  async notifyAdminDocumentUploaded(guide, user, document) {
    const adminEmails = this.getAdminEmails();

    if (adminEmails.length === 0) {
      console.log("No admin emails configured");
      return;
    }

    const subject = `New Document Upload - ${document.type} - LocalGuide`;
    const message = `${user.name} uploaded a new document: ${document.type}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Document Uploaded</h2>
        <p>${
          user.name
        } has uploaded a new document that requires verification.</p>
        <h3>Details:</h3>
        <ul>
          <li><strong>Guide:</strong> ${user.name} (${user.email})</li>
          <li><strong>Document Type:</strong> ${document.type
            .replace("_", " ")
            .toUpperCase()}</li>
          <li><strong>Upload Date:</strong> ${new Date().toLocaleString()}</li>
        </ul>
        <p><img src="${
          document.url
        }" alt="Document" style="max-width: 400px; margin: 20px 0;" /></p>
        <p><a href="${process.env.FRONTEND_URL}/admin/guides/${
      guide._id
    }/documents">Review Document</a></p>
      </div>
    `;

    try {
      await sendAdminNotification(adminEmails, subject, message, html);
      console.log("Admin notification sent for document upload");
    } catch (error) {
      console.error("Failed to send admin notification:", error);
    }
  }

  /**
   * Notify guide about document approval/rejection
   */
  async notifyGuideDocumentStatus(user, document, status, note) {
    // This would typically send an email or push notification to the guide
    // For now, we'll just log it
    console.log(
      `Document ${document.type} for guide ${user.email} is ${status}`
    );

    // TODO: Implement guide notification via email
  }

  /**
   * Notify guide about new trip request
   */
  async notifyGuideNewTripRequest(guide, trip, tourist) {
    console.log(
      `New trip request for guide ${guide.user.email} from tourist ${tourist.email}`
    );

    // TODO: Implement guide notification via email/push
  }

  /**
   * Notify tourist about trip status change
   */
  async notifyTouristTripStatusChange(tourist, trip, newStatus) {
    console.log(
      `Trip status changed to ${newStatus} for tourist ${tourist.email}`
    );

    // TODO: Implement tourist notification via email/push
  }

  /**
   * Notify guide about incoming call
   */
  async notifyGuideCall(guideUserId, touristUserId, callId) {
    console.log(
      `Incoming call for guide ${guideUserId} from tourist ${touristUserId}`
    );
    console.log(`Call session ID: ${callId}`);

    // TODO: Implement real-time notification via WebSocket/Push Notification
    // For now, this is a placeholder for future implementation
  }

  /**
   * Notify guide that they were selected for a trip
   */
  async notifyGuideSelected(guide, trip) {
    console.log(`Guide ${guide._id} selected for trip ${trip._id}`);

    // TODO: Implement guide notification via email/push
  }
  /**
   * Notify guide that trip is pending confirmation (after call)
   */
  async notifyGuideTripPendingConfirmation(guide, trip) {
    console.log(`Trip ${trip._id} pending confirmation for guide ${guide._id}`);
    // TODO: Implement guide notification via email/push
  }

  /**
   * Notify tourist that trip has been accepted
   */
  async notifyTouristTripAccepted(tripId) {
    console.log(`Trip ${tripId} accepted by guide. Notifying tourist...`);
    // TODO: Implement tourist notification via email/push
  }

  /**
   * Notify guide about new trip (alias for notifyGuideNewTripRequest)
   */
  async notifyGuideNewTrip(guide, trip, tourist) {
    return this.notifyGuideNewTripRequest(guide, trip, tourist);
  }

  /**
   * Notify tourist that trip has been confirmed by guide
   */
  async notifyTouristTripConfirmed(tourist, trip) {
    console.log(
      `Trip ${trip._id} confirmed by guide. Notifying tourist ${tourist.email}...`
    );
    // TODO: Implement tourist notification via email/push
  }

  /**
   * Notify tourist that trip is awaiting payment
   */
  async notifyTouristTripAwaitingPayment(tourist, trip) {
    console.log(
      `Trip ${trip._id} accepted by guide. Awaiting payment from tourist ${tourist.email}...`
    );
    // TODO: Implement payment notification via email/push
    // This could include a link to the payment page
  }
}

export default new NotificationService();
