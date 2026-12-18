// Optional separate module. Do not install until the owner explicitly authorizes test-only mail.
// Add sendApprovedTestEmail to the spreadsheet menu manually; it is never used by weeklyReminderJob.
function sendApprovedTestEmail() {
  actor_();
  const p=PropertiesService.getScriptProperties();
  const recipient=String(p.getProperty('APPROVED_TEST_RECIPIENT')||'').trim();
  if(p.getProperty('ENABLE_TEST_EMAIL')!=='true'||!/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(recipient)||recipient.endsWith('.invalid'))throw Error('Test mail disabled or invalid approved recipient.');
  const ui=SpreadsheetApp.getUi();
  const confirmation=ui.prompt('Send one synthetic test email','Only '+recipient+' will receive the test. Enter SEND TEST to authorize this one email.',ui.ButtonSet.OK_CANCEL);
  if(confirmation.getSelectedButton()!==ui.Button.OK||confirmation.getResponseText()!=='SEND TEST')return;
  withLock_(()=>{
    const key='TEST_MAIL_'+Business.today(),s=readState_();
    // Claim the daily attempt before calling mail. An uncertain result must be investigated, never auto-retried.
    if(p.getProperty(key))throw Error('A test attempt was already claimed today. Review the log before a later attempt.');
    p.setProperty(key,'claimed');let status='Submitted to MailApp (not delivery confirmation)',error='';
    try{MailApp.sendEmail(recipient,'TaskFlow AI — explicitly authorized synthetic test','This is a test from a fictional portfolio workflow. No client information is included.');p.setProperty(key,'submitted');}
    catch(e){status='Failed or uncertain';error=String(e.message||e);p.setProperty(key,'uncertain');}
    s.audit.unshift({at:new Date().toISOString(),event:'Authorized test mail attempt',id:key,detail:status+(error?' | '+error:'')});
    writeState_(s);
  });
}
