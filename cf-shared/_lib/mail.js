/* Sends email through Resend. Needs RESEND_API_KEY (and optionally MAIL_FROM). */
const FROM = () => process.env.MAIL_FROM || "Prophetic Intercession <no-reply@propheticintercession.org>";
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function wrap(title, bodyHtml) {
  return '<div style="background:#150d09;padding:28px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:520px;margin:0 auto;background:#fffaf3;border-radius:14px;overflow:hidden">' +
    '<div style="background:#1b100b;padding:18px 24px;border-bottom:3px solid #e07a1f"><span style="color:#f2c24a;font-weight:700;letter-spacing:.04em">PROPHETIC INTERCESSION</span></div>' +
    '<div style="padding:26px 24px;color:#2a1a10;font-size:15px;line-height:1.6"><h2 style="margin:0 0 12px;font-size:20px;color:#1b100b">' + esc(title) + '</h2>' + bodyHtml + '</div>' +
    '<div style="padding:14px 24px;background:#f3e6d2;color:#6b5646;font-size:12px">Douala, Cameroon &middot; propheticintercession.org</div></div></div>';
}
async function sendMail(to, subject, html, text) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "Email sending is not configured yet." };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM(), to: [to], subject, html, text })
    });
    if (!r.ok) return { ok: false, error: "Mail provider said " + r.status };
    return { ok: true };
  } catch (e) { return { ok: false, error: "Could not reach the mail provider." }; }
}
function codeMail(to, code, firstTime) {
  const html = wrap(firstTime ? "Your sign-in code" : "Your password reset code",
    '<p>Use this code to ' + (firstTime ? 'finish setting up your Prophetic Intercession dashboard access' : 'reset your dashboard password') + ':</p>' +
    '<p style="font-size:34px;letter-spacing:8px;font-weight:700;color:#c4560a;margin:18px 0">' + esc(code) + '</p>' +
    '<p style="color:#6b5646;font-size:13px">It works for 15 minutes. If you did not ask for this, you can ignore this email.</p>');
  return sendMail(to, "Your Prophetic Intercession code: " + code, html, "Your code: " + code + " (valid 15 minutes)");
}
function inviteMail(to, name, link, inviter) {
  const html = wrap("You've been added to the team",
    '<p>' + (name ? 'Hello ' + esc(name) + ',' : 'Hello,') + '</p><p>' + esc(inviter || "The ministry") + ' has given you access to the Prophetic Intercession dashboard.</p>' +
    '<p><a href="' + esc(link) + '" style="display:inline-block;background:#e07a1f;color:#1b100b;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px">Open the dashboard</a></p>' +
    '<p>Enter this email address (<b>' + esc(to) + '</b>) and we will send you a code to create your own password.</p>');
  return sendMail(to, "You've been invited to the Prophetic Intercession dashboard", html, "Open " + link + " and enter " + to + " to create your password.");
}
function noticeMail(to, subject, line, link) {
  const html = wrap(subject, '<p>' + esc(line) + '</p><p><a href="' + esc(link) + '" style="color:#c4560a;font-weight:700">Open the dashboard</a></p>');
  return sendMail(to, subject, html, line + " " + link);
}
module.exports = { sendMail, codeMail, inviteMail, noticeMail };
