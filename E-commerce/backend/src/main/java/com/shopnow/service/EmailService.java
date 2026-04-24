package com.shopnow.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.mail.MailException;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String userName, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("ShopNow – Your Verification Code");
            helper.setText(buildOtpHtml(userName, otp), true);

            mailSender.send(message);
        } catch (MessagingException | MailException e) {
            throw new RuntimeException("Failed to send OTP email.", e);
        }
    }

    private String buildOtpHtml(String name, String otp) {
        return """
                <!DOCTYPE html>
                <html>
                <head>
                  <meta charset="UTF-8"/>
                  <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; background:#f5f5f5; margin:0; padding:0; }
                    .wrapper { max-width:520px; margin:40px auto; background:#ffffff; border-radius:16px;
                               overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,.1); }
                    .header { background:linear-gradient(135deg,#ff4141,#ff6b35); padding:32px; text-align:center; }
                    .header h1 { color:#fff; margin:0; font-size:28px; letter-spacing:1px; }
                    .header p  { color:rgba(255,255,255,.85); margin:6px 0 0; font-size:14px; }
                    .body { padding:36px 40px; text-align:center; }
                    .body p { color:#555; font-size:15px; line-height:1.6; margin:0 0 24px; }
                    .otp-box { display:inline-block; background:#fff5f5; border:2px dashed #ff4141;
                               border-radius:12px; padding:18px 40px; margin:0 auto 28px; }
                    .otp-box span { font-size:40px; font-weight:700; letter-spacing:10px; color:#ff4141; }
                    .expiry { color:#999; font-size:13px; }
                    .footer { background:#fafafa; padding:20px; text-align:center; color:#bbb; font-size:12px; }
                  </style>
                </head>
                <body>
                  <div class="wrapper">
                    <div class="header">
                      <h1>🛍️ ShopNow</h1>
                      <p>Email Verification</p>
                    </div>
                    <div class="body">
                      <p>Hi <strong>%s</strong>,<br>Use the code below to verify your email address.</p>
                      <div class="otp-box"><span>%s</span></div>
                      <p class="expiry">⏱ This code expires in <strong>10 minutes</strong>.<br>
                         Do not share it with anyone.</p>
                    </div>
                    <div class="footer">© 2024 ShopNow. All rights reserved.</div>
                  </div>
                </body>
                </html>
                """.formatted(name, otp);
    }
}
