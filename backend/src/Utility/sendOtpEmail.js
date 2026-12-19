import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

export const sendOTPEmail = async (email, otp, userName = "Admin") => {
    try {
        await transporter.sendMail({
            from: `"Jai Hind Autotech" <${process.env.SMTP_USER}>`,
            to: email,
            subject: "Login OTP - Jai Hind Autotech Admin",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
                    <div style="background: #1a365d; padding: 20px; text-align: center;">
                        <h2 style="color: white; margin: 0;">Jai Hind Autotech</h2>
                    </div>
                    <div style="padding: 30px; background: #f9fafb;">
                        <p style="color: #333; font-size: 16px;">Hello ${userName},</p>
                        <p style="color: #666;">Your OTP for login is:</p>
                        <div style="background: #e0f2fe; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
                            <h1 style="color: #1e40af; letter-spacing: 8px; margin: 0;">${otp}</h1>
                        </div>
                        <p style="color: #ef4444; font-size: 14px;">⚠️ Expires in 60 seconds. Do not share.</p>
                    </div>
                </div>
            `,
        });

        return { success: true };
    } catch (error) {
        console.error("Email error:", error.message);
        return { success: false, error: error.message };
    }
};