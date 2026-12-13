# Logic Apps Input Functions
Add input functions for Logic Apps to generate branded HTML email templates for pipeline execution reports.

![Logic Apps Workflow](../assets/logic-apps/email-notification-flow.png)

Following are the input functions used in the Logic Apps workflow to generate the email content dynamically based on the pipeline execution details.


## Compose Styled Entity Table
```
replace(

&#x20; replace(

&#x20;   replace(

&#x20;     body('Create\_HTML\_Table'),

&#x20;     '<table>',

&#x20;     '<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\" border=\\"0\\" style=\\"width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:13px;\\">'

&#x20;   ),

&#x20;   '<th>',

&#x20;   '<th style=\\"background-color:#163A5F;color:#FFFFFF;padding:12px 10px;text-align:left;border:1px solid #D9E2EC;font-size:12px;\\">'

&#x20; ),

&#x20; '<td>',

&#x20; '<td style=\\"padding:11px 10px;border:1px solid #D9E2EC;color:#334155;font-size:13px;\\">'

)
```



## Compose Email Header

```
concat(

'<html><body style=\\"margin:0;padding:20px;background:#F1F5F9;font-family:Arial,sans-serif;color:#263445;\\">',

'<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\" style=\\"max-width:800px;background:#FFFFFF;border:1px solid #E2E8F0;\\">',

'<tr><td style=\\"background:#12304A;padding:28px 30px;color:#FFFFFF;\\">',

'<div style=\\"font-size:24px;font-weight:bold;\\">CARESYNC</div>',

'<div style=\\"font-size:11px;color:#B9CCDD;padding-top:6px;\\">DATA PLATFORM | OPERATIONS</div>',

'</td></tr>',

'<tr><td style=\\"padding:28px 30px 12px;\\">',

'<div style=\\"font-size:22px;font-weight:bold;color:#12304A;\\">Pipeline Execution Report</div>',

'<div style=\\"font-size:13px;color:#64748B;padding-top:7px;\\">Automated data ingestion monitoring notification</div>',

'</td></tr>',

'<tr><td style=\\"padding:12px 30px 20px;\\">',

'<span style=\\"padding:10px 16px;font-weight:bold;font-size:13px;background:',

if(equals(triggerBody()?\['execution\_status'],'SUCCESS'),'#DCFCE7',if(equals(triggerBody()?\['execution\_status'],'FAILED'),'#FEE2E2','#FEF3C7')),

';color:',

if(equals(triggerBody()?\['execution\_status'],'SUCCESS'),'#166534',if(equals(triggerBody()?\['execution\_status'],'FAILED'),'#991B1B','#92400E')),

';\\">',

replace(coalesce(triggerBody()?\['execution\_status'],'UNKNOWN'),'\_',' '),

'</span></td></tr>',

'<tr><td style=\\"padding:0 30px 22px;font-size:14px;line-height:1.7;color:#475569;\\">',

'Hello Data Operations Team,<br/><br/>',

'The CARESYNC data ingestion pipeline execution report is provided below.',

'</td></tr>'

)
```






## Compose Email Metadata
```
concat(

'<tr><td style=\\"padding:0 30px 12px;\\">',

'<div style=\\"font-size:16px;font-weight:bold;color:#12304A;border-bottom:2px solid #E2E8F0;padding-bottom:10px;\\">01 | Pipeline Execution Summary</div>',

'</td></tr>',

'<tr><td style=\\"padding:0 30px 24px;\\">',

'<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\" style=\\"border-collapse:collapse;font-size:13px;\\">',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Environment</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['environment'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Project</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['project\_name'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Pipeline Name</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['pipeline\_name'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Execution Date</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['execution\_date'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Start Time (UTC)</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['start\_time\_utc'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">End Time (UTC)</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['end\_time\_utc'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">Duration</td><td style=\\"padding:11px;border:1px solid #E2E8F0;\\">',

coalesce(triggerBody()?\['total\_duration'],'N/A'),'</td></tr>',



'<tr><td style=\\"background:#F1F5F9;padding:11px;border:1px solid #E2E8F0;font-weight:bold;\\">ADF Run ID</td><td style=\\"padding:11px;border:1px solid #E2E8F0;font-size:12px;\\">',

coalesce(triggerBody()?\['adf\_run\_id'],'N/A'),'</td></tr>',



'</table></td></tr>'

)
```


## Compose Email Statistics
```
concat(

'<tr><td style=\\"padding:0 30px 12px;\\">',

'<div style=\\"font-size:16px;font-weight:bold;color:#12304A;border-bottom:2px solid #E2E8F0;padding-bottom:10px;\\">03 | Processing Statistics</div>',

'</td></tr>',

'<tr><td style=\\"padding:0 30px 24px;\\">',

'<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\" style=\\"border-collapse:collapse;font-size:13px;\\">',



'<tr><td style=\\"padding:13px;border:1px solid #E2E8F0;background:#F1F5F9;\\">Total Entities</td>',

'<td style=\\"padding:13px;border:1px solid #E2E8F0;font-weight:bold;\\">',

string(coalesce(triggerBody()?\['total\_entities'],0)),'</td>',



'<td style=\\"padding:13px;border:1px solid #E2E8F0;background:#F1F5F9;\\">Successful</td>',

'<td style=\\"padding:13px;border:1px solid #E2E8F0;color:#15803D;font-weight:bold;\\">',

string(coalesce(triggerBody()?\['successful\_entities'],0)),'</td></tr>',



'<tr><td style=\\"padding:13px;border:1px solid #E2E8F0;background:#F1F5F9;\\">Failed</td>',

'<td style=\\"padding:13px;border:1px solid #E2E8F0;color:#DC2626;font-weight:bold;\\">',

string(coalesce(triggerBody()?\['failed\_entities'],0)),'</td>',



'<td style=\\"padding:13px;border:1px solid #E2E8F0;background:#F1F5F9;\\">Skipped</td>',

'<td style=\\"padding:13px;border:1px solid #E2E8F0;font-weight:bold;\\">',

string(coalesce(triggerBody()?\['skipped\_entities'],0)),'</td></tr>',



'<tr><td colspan=\\"2\\" style=\\"padding:13px;border:1px solid #E2E8F0;background:#F1F5F9;font-weight:bold;\\">Total Records Processed</td>',

'<td colspan=\\"2\\" style=\\"padding:13px;border:1px solid #E2E8F0;font-size:17px;font-weight:bold;color:#12304A;\\">',

string(coalesce(triggerBody()?\['total\_records\_processed'],0)),

'</td></tr></table></td></tr>'

)
```


## Compose Email Outcome
```
concat(

'<tr><td style=\\"padding:0 30px 24px;\\">',

'<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\"><tr>',

'<td style=\\"padding:17px;background:#F1F5F9;border-left:4px solid #2563EB;\\">',

'<div style=\\"font-size:15px;font-weight:bold;color:#12304A;padding-bottom:8px;\\">04 | Execution Outcome</div>',

'<div style=\\"font-size:13px;line-height:1.7;color:#475569;\\">',

coalesce(triggerBody()?\['execution\_summary'],'No execution summary provided.'),

'</div></td></tr></table></td></tr>',



if(

or(

greater(int(coalesce(triggerBody()?\['failed\_entities'],0)),0),

not(equals(triggerBody()?\['execution\_status'],'SUCCESS'))

),

concat(

'<tr><td style=\\"padding:0 30px 24px;\\">',

'<table width=\\"100%\\" cellpadding=\\"0\\" cellspacing=\\"0\\"><tr>',

'<td style=\\"padding:17px;background:#FEF2F2;border-left:4px solid #DC2626;\\">',

'<div style=\\"font-size:15px;font-weight:bold;color:#991B1B;padding-bottom:10px;\\">05 | Exception Details</div>',

'<div style=\\"font-size:13px;line-height:1.8;color:#7F1D1D;\\">',

'<b>Failed Activity:</b> ',

coalesce(triggerBody()?\['error\_details']?\['failed\_activity'],'N/A'),

'<br/><b>Error Code:</b> ',

coalesce(triggerBody()?\['error\_details']?\['error\_code'],'N/A'),

'<br/><b>Error Message:</b> ',

coalesce(triggerBody()?\['error\_details']?\['error\_message'],'No error message provided.'),

'</div></td></tr></table></td></tr>'

),

''

)

)
```


## Compose Email Footer
```
concat(

'<tr><td style=\\"padding:0 30px 25px;font-size:13px;line-height:1.7;color:#475569;\\">',

'For operational assistance, please contact the Data Engineering Team.<br/><br/>',

'Regards,<br/><b style=\\"color:#12304A;\\">Data Engineering \&amp; Operations Team</b><br/>',

'CARESYNC Data Platform</td></tr>',

'<tr><td style=\\"background:#12304A;padding:20px 30px;color:#D5E2ED;font-size:11px;line-height:1.8;\\">',

'<b style=\\"color:#FFFFFF;\\">CARESYNC | DATA PLATFORM</b><br/>',

'Automated notification generated by the CARESYNC Data Platform.<br/>',

'Support: ',coalesce(triggerBody()?\['support\_email'],'example@gmail.com'),

'<br/>Please do not reply to this automated email.',

'</td></tr>',

'</table></body></html>'

)
```


## Compose Email Body
```
concat(

&#x20; outputs('Compose\_Email\_Header'),

&#x20; outputs('Compose\_Email\_Metadata'),

&#x20; '<tr><td style=\\"padding:0 30px 12px;\\"><div style=\\"font-size:16px;font-weight:bold;color:#12304A;border-bottom:2px solid #E2E8F0;padding-bottom:10px;\\">02 | Data Ingestion Details</div></td></tr>',

&#x20; '<tr><td style=\\"padding:0 30px 24px;\\">',

&#x20; outputs('Compose\_Styled\_Entity\_Table'),

&#x20; '</td></tr>',

&#x20; outputs('Compose\_Email\_Statistics'),

&#x20; outputs('Compose\_Email\_Outcome'),

&#x20; outputs('Compose\_Email\_Footer')

)
```
