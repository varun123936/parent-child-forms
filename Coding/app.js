var express = require('express');
var session = require('express-session');
const fetch = require('node-fetch');
const config = require('config');
const oracledb = require('oracledb');
const puppeteer = require('puppeteer');
const logger = require("./logger.js");
const qr = require('qrcode');
var path = require('path');
const open = require('open');
const Jasypt = require('jasypt');
const LocalStorage = require('node-localstorage').LocalStorage;
var fs = require('fs');
var request = require('request');

//const asposeWords = require('@aspose/words');

localStorage = new LocalStorage('./scratch');

const webService = require('./src/webService/ScubiService.js');
const dbService = require('./src/dbService/dbConnection.js');
const noticeService = require('./src/dao/noticeService.js');
const jsService = require('./src/jsService.js');
const appealSignatureService = require('./src/appealSignatureService.js');

//  --- START --> DB INITIALIZATION
const jasypt = new Jasypt();
jasypt.setPassword(process.env.JASYPT_ENCRYPTOR_PASSWORD);

const Port = 8080;
const host = config.get('HOST');
const port = config.get('PORT');
const username = config.get('USERNAME');
const password = jasypt.decrypt(config.get('PASSWORD'));
const dbName = config.get('DBNAME'); 

dbService.initializePool();

// --- END --> DB INITIALIZATION

const localTinyUrl = config.get('TINY_EDITOR_URL');

const multer = require('multer');
const upload = multer({ limits: { fieldSize: 25 * 1024 * 1024 } });

/*  Express Middle wares - START -  */

        var app = express();

          
        app.set('trust proxy', 1); // This tells Express to trust the first proxy

        app.use((req, res, next) => {
          const ip = req.headers['x-forwarded-for'] || req.ip;
          next();
        });  

        app.use(express.static(path.join(__dirname, config.get("TINY_APP_STATIC_FILES"))));
        app.use(express.static(path.join(__dirname, config.get("TINY_APP_EDITOR_SCRIPT"))));
        app.use(express.static(path.join(__dirname, config.get("TINY_APP_STATIC_CONFIG"))));

        var cors = require('cors');
        app.use(cors());
        app.use(express.json());

        app.use(cors({
          origin: config.get("SCUBI_BASE_URL") 
        }));

/*  Express Middle wares - END -  */
var envDepTime = Date.now();

app.get('/monitoring', function (req, res) {
  const  deplymentTime =new Date(envDepTime); ;
  const month = String(deplymentTime.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const day = String(deplymentTime.getDate()).padStart(2, '0');
  const year = String(deplymentTime.getFullYear()).slice(-2); // Get last two digits of the year

  const hours = String(deplymentTime.getHours()).padStart(2, '0');
  const minutes = String(deplymentTime.getMinutes()).padStart(2, '0');
  const seconds = String(deplymentTime.getSeconds()).padStart(2, '0');

  res.send(`<p style=' font-size: 30px; font-weight:bold;'> NC - Dynamic Node App is Running ... 
      <div style=' font-size: 20px; font-weight:bold; padding-left: 50px;'>ENV - ${config.get("ENV") }</div>
      <div style=' font-size: 20px; font-weight:bold; padding-left: 50px;'>Time - ${month}/${day}/${year} ${hours}:${minutes}:${seconds}</div>
      </p>`);
});


app.post('/fetchFragments', upload.any(), async function (req, res) {
  let connection;
 
  try {
    connection = await oracledb.getConnection({
      user: `${username}`,
      password: `${password}`,
      connectionString: `${host}:${port}/${dbName}`,
    });

    const { iss_code, dec_code, fg_type_code } = req.body;
    oracledb.fetchAsBuffer = [oracledb.BLOB];

    const query = ` SELECT ncf.FRG_CD, nf.FRG_CNTN, ncf.TSK_LST_TTL, ncf.TSK_DFLT, ncf.TSK_LST_GRP, ncf.DISP_ORD
      FROM NOTICE_FRAGMENTS_MAPPING ncf 
      INNER JOIN NOTICE_FRAGMENTS nf ON nf.FRG_CD = ncf.FRG_CD 
      WHERE ncf.ISS_CDS LIKE :iss_code AND ncf.DSC_CD LIKE :dec_code AND nf.FRG_TYP_CD = :fg_type_code 
      order by ncf.TSK_LST_GRP, ncf.DISP_ORD, ncf.FRG_CD `;

    const binds = {
      iss_code: `%"${iss_code}"%`,
      dec_code: `%"${dec_code}"%`,
      fg_type_code: fg_type_code
    };

    const result = await connection.execute(query, binds, { outFormat: oracledb.OUT_FORMAT_OBJECT });

    const rows = result.rows;
    const htmlContents = [];
    const dicDtsMap = new Map();

    var relevantDicData = [];

    for(let i =0; i< rows.length; i++){

      let dicQuery = "SELECT TRN_DIC_CD, CNT_ENG FROM TRANSLATION_DICTIONARY WHERE TRN_DIC_CD LIKE 'FRG-" + await rows[i].FRG_CD + "%'";

      var noticeDetails = {
        frg_cd : await rows[i].FRG_CD,
        content: Buffer.from(await rows[i].FRG_CNTN).toString('utf-8'),
        tskTtl: await rows[i].TSK_LST_TTL,
        tskDefault: await rows[i].TSK_DFLT,
        tskgrp: await rows[i].TSK_LST_GRP,
        dspOrd: await rows[i].DISP_ORD
      }
      htmlContents.push(noticeDetails);
      
    const dicResult = await connection.execute(dicQuery);
    if(dicResult.rows && dicResult.rows.length >0){
      dicResult.rows.forEach(row => {
        dicDtsMap.set(row[0], row[1]);
      })

    }
    }
    
    await connection.close();
    res.status(200).send({
      data:{ 
        fragFetched: htmlContents,
        relevantDicDetails : JSON.stringify(Object.fromEntries(dicDtsMap))
      }
    });

  } catch (err) {
     logger.error(err.message + err.stack);
     res.status(400).send("Error occured. Please reach out to support team")     
  }
});

app.options('/*', (_, res) => {
  res.sendStatus(200);
});

app.get('/fetchUrls',async (req, res)  => {
  var isDynNtcTrnsEnbld =  await noticeService.getAITrnsEnbld(req.query.formId);

  var urls = {
    tinyBaseUrl : config.get("TINY_EDITOR_URL"),
    scubiBaseUrl : config.get("SCUBI_BASE_URL"),
    aiTrasnServiceUrl : config.get("AI_TRANS_SERVICE_URL"), 
    exportPdfUrl : config.get("TINY_EXPORT_PDF_URL"),
    isDynNtcTrnsEnbld: isDynNtcTrnsEnbld
  }
  res.send(urls);
});

app.get('/doc-editor', (req, res) => {
  var formId = req.query.formId;
  const initialNoticeId = req.query.initialNoticeId;
  const cntnId = req.query.cntnId;
  const appealSS = req.query.appealSnapShot;
  const prevScreen = req.query.prevScreen;
  const partyId = req.query.partyId;
  const locale = req.query.localeCd;
  const selectedOptionId = req.query.selectedOptionId;

  var selectedFormId = formId;
  formId = retrieveSelectedForm(formId);
 
  var formPath = '';
  if (!locale || locale === 'en_US') {
    formPath = '/' + formId;
  }

  var additionalParams = '';

  if(formId=='LA100' || formId=='LA150' || formId=='LA220' ){
    additionalParams += '&selectedOptionId=' + selectedOptionId;
  }

  var editorPath = localTinyUrl + formPath + '.html?'
    + 'action=openEditor'
    + '&initialNoticeId=' + initialNoticeId
    + '&selectedFormId=' + selectedFormId
    + '&cntnId=' + cntnId
    + '&prevScreen=' + prevScreen
    + '&appealSS=' + appealSS
    + '&partyId=' + partyId
    + additionalParams;

  res.redirect(editorPath);
})

app.get('/translation-editor', (req, res) => {
  res.redirect(localTinyUrl+'/translationstatus.html?'
        +'&role='+req.query.role);
})

app.get('/tmplt-creator', (req, res) => {
  const formId = req.query.formId;
  const noticeId = req.query.noticeId;
  const appealSS = req.query.appealSnapShot;
  const prevScreen = req.query.prevScreen ? req.query.prevScreen  : 'appealNotice';

  res.redirect(localTinyUrl+'/'+formId+'.html?'
        +'action=createTemplate&noticeId='+noticeId
        +'&prevScreen='+prevScreen
        +'&appealSS='+appealSS);
})

app.post('/saveData', upload.any(), async function (req, res) {
  
  var htmlContent = req.files[0].buffer;
  let connection;

  try {
    connection = await dbService.getDbConnection();

    const queryGetTmpltId = 'SELECT TEMPLATE_ID FROM NOTICE_TEMPLATE_CONTENTS WHERE FORM_ID = :1 ';
    var tmpltId = await connection.execute(queryGetTmpltId, [req.body.formId]);

    const querySaveNcs = 'insert into NOTICE_CONTENTS_SAVE (TEMPLATE_ID, NOTICE_CONTENTS, PRTY_ID, LCL_TYP_CD) VALUES (:1,:2,:3, :4)';
    var binds = [tmpltId.rows[0][0], htmlContent, req.body.partyId, 'en_US'];
    var result = await connection.execute(querySaveNcs, binds);

    const queryGetCsId = 'SELECT SAVE_NOTICE_ID FROM NOTICE_CONTENTS_SAVE WHERE ROWID = :1 ';
    var csId = await connection.execute(queryGetCsId, [result.lastRowid]);
    connection.commit();

    await webService.saveCpmNotice(req.body.appealSS, req.body.initialNoticeId, csId && csId.rows[0] ? csId.rows[0][0] : null);


  } catch (err) {
    console.error(err);
  } finally {
    await connection.close();
    res.send(csId);
  }
})
  


function stringToByteArray(s){

  // Otherwise, fall back to 7-bit ASCII only
  var result = new Uint8Array(s.length);
  for (var i=0; i<s.length; i++){
      result[i] = s.charCodeAt(i);/* w ww. ja  v  a 2s . co  m*/
  }
  return result;
}

app.get('/getDataByFormId', async function (req, res) {
  var finalResult;
  var formId = req.query.formId;
  const oracledb = require('oracledb');
  oracledb.fetchAsString = [oracledb.CLOB]

  let connection;
  if (!host || !port) {
    console.error('database configuration settings not set');
  }
  try {
    
    connection = await oracledb.getConnection({
      user: `${username}`,
      password: `${password}`,
      connectionString: `${host}:${port}/${dbName}`,
    });

    result = await connection.execute(
      `SELECT JSON_CNTNT FROM CPM_NOTICES WHERE FORM_ID = :1 AND CASE_ID = 7152789`,
      [formId], { outFormat: oracledb.OUT_FORMAT_OBJECT });
    finalResult = result.rows[0];

    connection.commit();
  } catch (err) {
    console.error(err);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }
  let json = JSON.parse(finalResult.JSON_CNTNT);
  res.send(json);
})


app.use('/verify', function (req, res, next) {
  res.redirect('/user');
  next();
});


app.get('/getHtmlTemplate', async function (req, res) {
  var finalResult;
  var formId = req.query.formId;
  oracledb.fetchAsBuffer = [oracledb.BLOB];

  let connection;
  if (!host || !port) {
    console.error('database configuration settings not set');
  }
  try {
    connection = await oracledb.getConnection({
      user: `${username}`,
      password: `${password}`,
      connectionString: `${host}:${port}/${dbName}`,
    });
    
    result = await connection.execute(
      `SELECT NOTICE_CONTENTS FROM NOTICE_TEMPLATE_CONTENTS WHERE FORM_ID = :1`,
      [formId], { outFormat: oracledb.OUT_FORMAT_OBJECT });
    finalResult = result.rows[0];
    connection.commit();
  } catch (err) {
    console.error(err);
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error(err);
      }
    }
  }

  let json = finalResult.NOTICE_CONTENTS.toString();
  res.send(json);
})


app.get('/generateQRCode', async function (req, res) {
  var qrNumber = req.query.qrNumber;
  /* var opts = {
    errorCorrectionLevel: 'H',
    type: 'image/jpeg',
    quality: 0.3,
    margin: 1,
    color: {
      dark:"#010599FF",
      light:"#FFBF60FF"
    }
  } */
  const qrCode = await qr.toDataURL(qrNumber, { margin: 0 });
  res.send(qrCode);
})


app.post('/sendNotice', function (req, res) {
  /* req.url = __dirname + "\\public\\NCHLA360.html";
  app.handle(req, res); */
  res.writeHead(301, {
    Location: `http://localhost:3000/NCHLA360.html`
  }).end();
})
var startTime ;

var resultingbytes = '';
app.post('/generate-byte-pdf', upload.any(), async function (req, res) {
  startTime = new Date();

  var formId = req.body.formId;
  const noticeId = req.body.noticeId;  
  var initialNoticeId;  
  const cntnId =  req.body.cntnId;
  const auditAction = req.body.auditAction ? req.body.auditAction : null;
  const locale = req.body.localeCd;
  const mailDt = req.body.mailDt ? req.body.mailDt : null;

  logger.info("[generate-byte-pdf] Audit action " + auditAction);

  if(auditAction && auditAction == 'directSend'){
    const reqJSON = req.body.json;
    let jsonCnctn;

    try {
      jsonCnctn = await dbService.getDbConnection();

        var result = await jsonCnctn.execute('insert into NOTICE_TRANSACTION_JSON (JSON_CNTN) VALUES (:1)', 
            [reqJSON] , { autoCommit: true } );

        const queryGetCsId = 'SELECT TRSC_ID FROM NOTICE_TRANSACTION_JSON WHERE ROWID = :1 ';
        var returnId = await connection.execute(queryGetCsId, [result.lastRowid]);
        initialNoticeId = returnId.rows[0][0];
        jsonCnctn.commit();

    } catch (err) {
        logger.info("Error in [generate-byte-pdf]  save json  " + err)
    } finally {
        await jsonCnctn.close()
    }
  }
    var selectedFormId = formId;
    formId = retrieveSelectedForm(formId);

    var formPath =  '' + formId;
    
    if(locale && locale === 'es_US' && formId==="NCHLA360"){
      formPath =  formId + '_es';
    }
    else if(locale && locale === 'es_US' && formId=="NCLLA200"){
      formPath =  formId + '_es';
    }

    const browser = await puppeteer.launch({args: ['--no-sandbox','--disable-setuid-sandbox']});
      const page = await browser.newPage();
      
  
      var formHtmlPath = config.get('TINY_EDITOR_URL') + '/' +formPath+'.html?'
      +'action=generateHtml2Pdf&noticeId='+noticeId
      + '&initialNoticeId=' + initialNoticeId
      +'&auditAction='+auditAction
      +'&mailDt='+mailDt
      +'&localeCd='+locale
      +'&selectedFormId='+selectedFormId
      +'&cntnId='+ cntnId ;

      logger.info("[generate-byte-pdf] Path: " + formHtmlPath);  
      await page.setViewport({ width: 1280, height: 800, deviceScaleFactor:1 });

      var idleTimCnfg = 5500;
      if(locale && locale === 'es_US'){
        idleTimCnfg = 7000;
      }

      await Promise.all([ page.goto(formHtmlPath,
         {
          timeout: 25000,
          waitUntil: ["load", "domcontentloaded" ]
        }),
        page.waitForNetworkIdle({ idleTime: idleTimCnfg }),
      ]);
      setTimeout(async function() {
        let connection;
        try{
          connection = await dbService.getDbConnection();
          oracledb.fetchAsBuffer = [oracledb.BLOB];
          var queryRtvNcPdfCnt = 'SELECT PDF_CNT FROM NOTICE_PDF_CONTENT WHERE CPM_NOTIC_ID = :1 order by DATE_CREATED desc';
          var binds = [noticeId];

          if(auditAction == 'directSend'){
            queryRtvNcPdfCnt = 'SELECT PDF_CNT FROM NOTICE_PDF_CONTENT WHERE INIT_NTC_ID = :1  order by DATE_CREATED desc';
            binds = [initialNoticeId]
          }

          var result = await connection.execute(queryRtvNcPdfCnt, binds);
          var byte = result && result.rows[0] && result.rows[0][0]  ? result.rows[0][0].toString() : '';
          connection.commit();
        }
        catch(error){
          logger.error("[New-generate-byte-pdf] " + error);
        }
        finally{
          await connection.close();
          await browser.close();
        }
        var endTime = new Date();
         const millisecondsDiff = endTime.getTime()- startTime.getTime();
         const now = new Date();
         logger.info(`Difference in seconds: ${millisecondsDiff/1000}`  +' at ' + now.getTime());
        res.send(byte);
      }, 5000);
});
  
app.post('/save-byte-pdf', upload.any(), async function (req, res) {
  var auditAction = req.body.auditAction;
  let connection;
  try{
    connection = await dbService.getDbConnection();

    if(auditAction == 'directSend'){
      const initialNoticeId = req.body.initialNoticeId;  
      const querySaveNcPdfCnt = 'insert into NOTICE_PDF_CONTENT'+
      ' ( INIT_NTC_ID, PDF_CNT) VALUES (:1, :2)';
      var binds = [initialNoticeId, req.files[0].buffer];
  
      await connection.execute(querySaveNcPdfCnt, binds);
      
    }
    else{
      const noticeId = req.body.noticeId;  

      const querySaveNcPdfCnt = 'insert into NOTICE_PDF_CONTENT'+
      ' ( CPM_NOTIC_ID, PDF_CNT) VALUES (:1, :2)';
      var binds = [noticeId, req.files[0].buffer];
  
      await connection.execute(querySaveNcPdfCnt, binds);

    }
    connection.commit();
    await connection.close();
  }
  catch(error){
    logger.error("[save-byte-pdf] " + error);
  }
  logger.info("Before sending response !!")
  res.send('Completed Successfully');
});




function postCode(byteArray, jsonData) {

  var request = require("request");
  var noticeUpload;

  var microservice_url = "http://internal-correspondence-test-des-nc-gov-396956218.us-gov-west-1.elb.amazonaws.com:8080/noticeGeneration/uploadNotice";
  try {
    request.post(
      microservice_url,
      { json: { file: byteArray, docIndexFieldsVO: (jsonData.docIndexFieldsVO) } },
      function (error, response, body) {
        if (!error && response.statusCode == 200) {
          noticeUpload = true;
        } else {
          noticeUpload = false;
        }
      }
    )
  } catch (err) {
    console.error(err);
    noticeUpload = false;
  }
  return noticeUpload;
}




// Postman main service
app.post('/dynamic-post-pdf-endpoint', function (req, res) {

  if (req.body.formId === 'NCHLA360') {
    open(localTinyUrl+'/NCHLA360.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  } else if (req.body.formId === 'NCJLA700') {
    open(localTinyUrl+'/NCJLA700.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  } else if (req.body.formId === 'NCJLA710') {
    open(localTinyUrl+'/NCJLA710.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  } else if (req.body.formId === 'NCJLA720') {
    open(localTinyUrl+'/NCJLA720.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  } else if (req.body.formId === 'NCJLA730') {
    open(localTinyUrl+'/NCJLA730.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  } else if (req.body.formId === 'NCHLA306') {
    open(localTinyUrl+'/NCHLA306.html?action=editNotice', { app: ['google chrome', '--incognito'] });
    res.send("URL is successfully open");
  }
  // } else if (req.body.formId === 'NCHLA306') {
  //   open('http://localhost:3000/NCHLA306.html?formId=', { app: ['google chrome', '--incognito'] });
  //   res.send("URL is successfully open");
  // }
})

app.post('/saveTemplate',  upload.any(), async function (req, res) {  
  var status = await noticeService.saveHtmlTemplate(req.body.formId, req.files[0].buffer);
  res.send(status);
})

app.get('/getHtmlTmplt', async function (req, res) {
  var htmlData = await noticeService.getHtmlTmplt(req.query.formId);
  res.send(htmlData);
})

app.get('/getHtml', async function (req, res) {
    var htmlData = await noticeService.getHtml(req.query.noticeId);
    res.send(htmlData);
})


app.get('/getJsonDataByCntntId', async function (req, res) {
  var noticeId = await noticeService.getNoticeId(req.query.cntnId);

  var jsonData = await noticeService.getJson(noticeId);
  res.send(jsonData);
})
app.get('/getJsonData', async function (req, res) {
  var jsonData = await noticeService.getJson(req.query.noticeId);
  res.send(jsonData);
})

app.get('/getInitialNoticeData', async function (req, res) {
  var jsonData = await noticeService.getInitialNoticeData(req.query.initialNoticeId);
  res.send(jsonData);
})

app.post('/send-pdf', upload.any(), async function (req, res) {
  var formId = req.body.formId;
  const noticeId = req.body.noticeId;
  const cntnId =  req.body.cntnId;
  const auditAction = req.body.auditAction ? req.body.auditAction : null;
  const locale = req.body.localeCd;

  logger.info("[send-pdf] Initiated ")
  var result;
  await jsService.generatePDFfromHTML(formId, noticeId, cntnId, auditAction, locale)
                 .then((pdfRes) => { 
                  result = pdfRes;
                        logger.info('PDF generated successfully') 
                      })
                    .catch(err => console.error('Error generating PDF:', err));
  res.send(result);
});

app.post('/send-pdf2', upload.any(), async function (req, res) {
  var formId = req.body.formId;
  const noticeId = req.body.noticeId;
  const cntnId =  req.body.cntnId;
  const auditAction = req.body.auditAction ? req.body.auditAction : null;
  const locale = req.body.localeCd;

  logger.info("[send-pdf] Initiated ")
  var result2;
  await jsService.generatePDFfromHTML2(formId, noticeId, cntnId, auditAction, locale)
                 .then((pdfRes) => { 
                      result2 = pdfRes;
                        logger.info('PDF generated successfully') 
                      })
                    .catch(err => console.error('Error generating PDF:', err));
  res.send(result2);
});

app.post('/send-htm2pdf', upload.any(), async function (req, res) {
  var formId = req.body.formId ? req.body.formId : 'NCHLA360';
  var noticeId = req.body.noticeId ? req.body.noticeId : '21143048';
  var cntnId = req.body.cntnId ? req.body.cntnId : '1232';

  res.redirect(localTinyUrl+'/'+formId+'.html?action=generateHtml2Pdf&noticeId='+noticeId+'&cntnId='+cntnId);
})

app.post('/ldapAuthenticate', upload.any(), async function (req, res) {
  var username = req.body.username;
  var password = req.body.password; 
  var response = await webService.authenticateUser(username, password);

  if(response == 'INR'){
    res.send( response);
  }
  else{
    req.session.sc_security_token = response.securityToken;
    res.send( response.loginStatusCd);
  }
})

app.get('/navigateToTransWindow', upload.any(), async function (req, res) {
  var transId = req.query.transId ;
  var translationStatus = req.query.translationStatus ;

  res.redirect(localTinyUrl+ '/TranslationContainer.html?transId='+transId+ '&translationStatus='+translationStatus);
})

app.get('/getTransData', upload.any(), async function (req, res) {
  var transId = req.query.transId ;
  var data = await noticeService.getTransData(transId);

  res.send(data);
})

app.get('/getTransReqData', upload.any(), async function (req, res) {
  var transId = req.query.transId ;
  var data = await noticeService.getTransRequestContent(transId);

  res.send(data);
})

app.get('/retrieveTransReqHtml', upload.any(), async function (req, res) {
  var cntnId = req.query.cntnId ;
  var htmlData = await noticeService.getTransRequestHtml(cntnId);

  res.send(htmlData);
})

app.post('/saveTransData', upload.any(), async function (req, res) {

  var htmlContent = req.files[0].buffer;
  var transId = req.body.transId;
  
  await noticeService.saveTransData(htmlContent, transId);

  res.send('Completed');
})


app.post('/updateTranslationStatus', upload.any(), async function (req, res) {
  var transId = req.body.transId;
  await noticeService.updateTranslationStatus(transId);

  res.send('Completed');
})


app.post('/updateInPrgoTranslationStatus', upload.any(), async function (req, res) {
  var transId = req.body.transId;
  await noticeService.updateInPrgoTranslationStatus(transId);

  res.send('Completed');
})

app.post('/saveCntnData', upload.any(), async function (req, res) {
  let connection;
  let csId = null;
  let saveDate = null; // Initialize saveDate to avoid reference errors

  try {
    connection = await dbService.getDbConnection();
    if (!connection) {
      throw new Error("Database connection failed.");
    }

    const htmlContent = req.files[0]?.buffer;
    var cntnId = req.body.cntnId;
    var selectedFormId = req.body.selectedFormId;
    var selectedOptionId = req.body.selectedOption;
    var la100TskSelection = req.body.la100tskSelection;
    const partyId = req.body.partyId;
    const contentEdited = req.body.contentEdited;

    // Check if record exists
    const checkQuery = `SELECT COUNT(1) AS count FROM NOTICE_CONTENTS_SAVE WHERE SAVE_NOTICE_ID = :1`;
    const checkResult = await connection.execute(checkQuery, [cntnId]);
    const recordExists = checkResult.rows[0][0] > 0;
    if (cntnId && cntnId > 0 && cntnId != undefined && recordExists) {
      
      // Move old content to history
      const insertHistoryQuery = `
        INSERT INTO NOTICE_CONTENT_HISTORY (CNTN_ID, NOTICE_CONTENTS)
        SELECT SAVE_NOTICE_ID, NOTICE_CONTENTS FROM NOTICE_CONTENTS_SAVE WHERE SAVE_NOTICE_ID = :1
      `;
      await connection.execute(insertHistoryQuery, [cntnId]);

      // Update existing content
      const updateQuery = `
        UPDATE NOTICE_CONTENTS_SAVE
        SET NOTICE_CONTENTS = :1, EDIT_IND = :2
        WHERE SAVE_NOTICE_ID = :3
      `;
      await connection.execute(updateQuery, [htmlContent, contentEdited, cntnId]);
      csId = cntnId;

      // Fetch modified date
      const dateQuery = `SELECT TO_CHAR(DATE_MODIFIED, 'MM-DD-YYYY HH24:MI:SS AM') FROM NOTICE_CONTENTS_SAVE WHERE SAVE_NOTICE_ID = :1`;
      const dateResult = await connection.execute(dateQuery, [csId]);
      saveDate = dateResult.rows.length ? dateResult.rows[0][0] : null;
      logger.info("Modified date: ",saveDate)
      
    } else {
      // Insert new record
      const insertQuery = `
  INSERT INTO NOTICE_CONTENTS_SAVE (NOTICE_CONTENTS, PRTY_ID, EDIT_IND, IN_USE_IND)
  VALUES (:1, :2, :3, :4)
  RETURNING SAVE_NOTICE_ID INTO :5
`;

      const saveResult = await connection.execute(insertQuery, {
        1: htmlContent,
        2: partyId,
        3: contentEdited,
        4: 'Y', // Set IN_USE_IND to 'Y' for new records
        5: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
      });

      csId = saveResult.outBinds[5][0];

      // Fetch created date
      const dateQuery = `SELECT TO_CHAR(DATE_CREATED, 'MM-DD-YYYY HH24:MI:SS AM') FROM NOTICE_CONTENTS_SAVE WHERE SAVE_NOTICE_ID = :1`;
      const dateResult = await connection.execute(dateQuery, [csId]);
      saveDate = dateResult.rows.length ? dateResult.rows[0][0] : null;

      if (!csId) {
        throw new Error("Failed to retrieve SAVE_NOTICE_ID.");
      }
    }

    // Commit transaction
    await connection.commit();

    // Send response ONCE here
    return res.send({ csId, saveDate });

  } catch (err) {
    console.error('Error in saveCntnData:', err);

    // Ensure response is sent only once
    if (!res.headersSent) {
      return res.status(500).send({ error: 'Internal Server Error' });
    }
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.get('/getInUseStatusByCntntId', async function (req, res) {
  let connection;

  try {
    const cntnId = req.query.cntnId;

    if (!cntnId) {
      return res.status(400).send({ error: "Missing 'cntnId' parameter." });
    }

    connection = await dbService.getDbConnection();
    if (!connection) {
      throw new Error("Database connection failed.");
    }

    const query = `
      SELECT IN_USE_IND
      FROM NOTICE_CONTENTS_SAVE
      WHERE SAVE_NOTICE_ID = :1
    `;

    const result = await connection.execute(query, [cntnId]);

    if (result.rows.length === 0) {
      return res.status(404).send({ error: "Record not found for the given cntnId." });
    }

    const inUseInd = result.rows[0][0];

    return res.send({ cntnId, inUseInd });

  } catch (err) {
    console.error('Error in /getInUseStatus:', err);
    return res.status(500).send({ error: 'Internal Server Error' });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.post('/updateInUseStatus', async function (req, res) {
  let connection;

  try {
    const { cntnId, inUseInd } = req.body;

    // Validate input
    if (!cntnId || !['Y', 'N', null].includes(inUseInd)) {
      return res.status(400).send({
        error: "Invalid input. 'cntnId' and 'inUseInd' ('Y' or 'N') are required."
      });
    }

    connection = await dbService.getDbConnection();
    if (!connection) {
      throw new Error("Database connection failed.");
    }

    const updateQuery = `
      UPDATE NOTICE_CONTENTS_SAVE
      SET IN_USE_IND = :1
      WHERE SAVE_NOTICE_ID = :2
    `;

    const result = await connection.execute(updateQuery, [inUseInd, cntnId]);

    if (result.rowsAffected === 0) {
      return res.status(404).send({ error: "No record found with the provided cntnId." });
    }

    await connection.commit();

    return res.send({
      message: `IN_USE_IND successfully updated to '${inUseInd}' for cntnId ${cntnId}.`
    });

  } catch (err) {
    console.error('Error in /updateInUseStatus:', err);
    return res.status(500).send({ error: 'Internal Server Error' });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

app.get('/getModifiedDateByCntntId', async function (req, res) {
  let connection;

  try {
    const cntnId = req.query.cntnId;

    if (!cntnId) {
      return res.status(400).send({ error: "Missing 'cntnId' parameter." });
    }

    connection = await dbService.getDbConnection();
    if (!connection) {
      throw new Error("Database connection failed.");
    }

    const dateQuery = `
      SELECT TO_CHAR(DATE_MODIFIED, 'MM-DD-YYYY HH24:MI:SS AM')
      FROM NOTICE_CONTENTS_SAVE
      WHERE SAVE_NOTICE_ID = :1
    `;

    const dateResult = await connection.execute(dateQuery, [cntnId]);

    if (dateResult.rows.length === 0) {
      return res.status(404).send({ error: "Record not found for the given cntnId." });
    }

    const saveDate = dateResult.rows[0][0];

    return res.send({ cntnId, saveDate });

  } catch (err) {
    console.error('Error in /getModifiedDateByCntntId:', err);
    return res.status(500).send({ error: 'Internal Server Error' });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});


  app.post('/saveLocaleCntnData', upload.any(), async function (req, res) {
  
    var htmlContent = req.files[0].buffer;
    let connection;
  
    try {
      connection = await dbService.getDbConnection();
  
      const querySaveNcs = 'insert into NOTICE_CONTENTS_SAVE ( NOTICE_CONTENTS, PRTY_ID, NOTICE_ID, LCL_TYP_CD, ENG_CNTN_ID) VALUES (:1, :2, :3, :4, :5)';
      var binds = [htmlContent, req.body.partyId, req.body.noticeId, req.body.locale, req.body.engCntnId];

      var result = await connection.execute(querySaveNcs, binds);
      connection.commit();
    
    } catch (err) {
      console.error(err);
    } finally {
      await connection.close();

     res.send('Completed');
    }
  });
  

  app.get('/getCountyName', async function (req, res) {
  
    var countyId = req.query.countyId;
    let connection;
  
    try {
      connection = await dbService.getDbConnection();
  
      const queryGetCsId = 'SELECT CNTY_NM FROM COUNTIES WHERE CNTY_ID = :1 ';
      var countyName = await connection.execute(queryGetCsId, [Number(countyId)]);
      connection.commit();
  
    } catch (err) {
      console.error(err);
    } finally {
      await connection.close();

      var name = countyName && countyName.rows[0] && countyName.rows[0][0] ? countyName.rows[0][0] : '';
     var countyName = {
      countyName : name
     } ;
     res.send(countyName);
    }
  });

  app.post('/downloadDocx', async function (req, res) {
    await puppeteer.launch({ args: ['--no-sandbox'] }).then(async browser => {
      const page = await browser.newPage();
  
      page.on();
  
        await page.goto(localTinyUrl + '/TranslationContainer.html?action=preview&transId=' + req.query.transId + '&translationStatus=' + req.query.translationStatus);         
        page.on(); 
        logger.info(localTinyUrl + '/TranslationContainer.html?action=preview&transId=' + req.query.transId + '&translationStatus=' + req.query.translationStatus)
        const buffer =  await page.pdf({ format: 'A4',
        margin: {top: 18, left: 0, right: 0, bottom: 18}});

        res.send(buffer.toString('base64'));
      })
  });
  
  
  app.get('/getUserDetail', upload.any(), async function (req, res) {  
      res.send(appealSignatureService.getSignature(req.query.user));
  });
  app.get('/local-css', (req, res) => {
    alert("I am in local-css");
    res.sendFile('http://internal-correspondence-test-des-nc-gov-396956218.us-gov-west-1.elb.amazonaws.com:8084/stylesheets/global.css');
  });

    function retrieveSelectedForm(formId){
      var template = formId;
      if (['NCHLA301', 'NCHLA302', 'NCHLA303', 'NCHLA304', 'NCHLA353', 'HA355'].includes(formId)) {
        selectedFormId = formId;
        template = 'NCHLA_Dismissal';
      }
      else if (['NCHLA328', 'NCHLA310', 'NCHLA311', 'NCHLA312', 'NCHLA313', 'NCHLA314', 'NCHLA315', 'NCHLA316', 'NCHLA317', 'NCHLA309'].includes(formId)) {
        selectedFormId = formId;
        template = 'NCHLA_Remands';
      }
      else if (['NCHLA305', 'NCHLA318', 'NCHLA319', 'NCHLA320', 'NCHLA321', 'NCHLA322', 'NCHLA323',
       'NCHLA324', 'NCHLA325', 'NCHLA326', 'NCHLA327', 'NCHLA329', 'NCHLA330', 'NCHLA331', 'NCHLA332', 
       'NCHLA333', 'NCHLA334', 'NCHLA335', 'NCHLA336', 'NCHLA336NDQ', 'NCHLA336DQ', 'NCHLA337', 'NCHLA338', 'NCHLA339', 'NCHLA340',
       'NCHLA341', 'NCHLA342', 'NCHLA343', 'NCHLA344', 'NCHLA345', 'NCHLA346', 'NCHLA347', 'NCHLA348', 
       'NCHLA349', 'NCHLA350', 'NCHLA354', 'NCHLA355','NCHLA356','NCHLA358', 'NCHLA359', 
       'NCHLA370', 'NCHLA362', 'NCHLA371', 'NCHLA372'].includes(formId)) {
        selectedFormId = formId;
        template = 'NCHLA_Decisions';
      }
      return template;
    }  
    


app.get('/getCodeFlow', async function (req, res) {
  var codeFlow = config.get("CODE_FLOW");
  res.send(codeFlow);
})

app.get('/getAbsouluteURL', async function (req, res) {
  var absoluteImageUrl = config.get("IMAGE_BASE_URL");
  res.send(absoluteImageUrl);
})

app.get('/getTinyExportPdfUrl', async function (req, res) {
  var tinyExportPdfUrl = config.get("TINY_EXPORT_PDF_URL");
  res.send(tinyExportPdfUrl);
})

app.post('/loadDBBlocks', async function (req, res) { 
  var htmlData = await noticeService.retrieveHtmlDBBlocks(req.query.formId);
  res.send(htmlData);
});

app.post('/loadDBBlocksByCds', async function (req, res) { 
  var htmlDataElements = await noticeService.retrieveHtmlDBBlocksByCds(req.body.codes);
  res.send(htmlDataElements);
});

app.post('/loadAttchFromDB', async function (req, res) { 
  var htmlData = await noticeService.retrieveAttchHtmlFromDB(req.body.attchIds, req.body.sendToPartyId);
  res.send(htmlData);
});

const { PDFDocument, rgb, StandardFonts, degrees } = require('pdf-lib');

app.post('/updatePdfBlob', upload.any(), async function (req, res) {
  try{

    const receivedPdf = await PDFDocument.load(req.files[0].buffer);
    const pages = receivedPdf.getPages();
    const font = await receivedPdf.embedFont(StandardFonts.HelveticaBold);
    const fontSize = 60;
    const watermarkText = "UNOFFICIAL COPY";
    const fontColor = rgb(0.64, 0.64, 0.64); // Light gray
  
    if(req.body.localeCd && req.body.localeCd == "es_US" ){
      for (const mergedPage of pages) {
        const { width, height } = mergedPage.getSize();
    
        mergedPage.drawLine({
          start: { x: 80, y: height - 545 },
          end: { x: width - 80, y: height - 190 },
          thickness: 6,
          color: fontColor,
          opacity: 0.5
        })
    
        mergedPage.drawText(watermarkText, {
          x: 125,
          y: height - 580,
          font,
          size: fontSize,
          color: fontColor,
          opacity: 0.5,
          rotate: degrees(38)
        });
    
        mergedPage.drawLine({
          start: { x: 122, y: height - 600 },
          end: { x: width - 40, y: height - 245 },
          thickness: 6,
          color: fontColor,
          opacity: 0.5
        })
      }
    }
  
    receivedPdf.setProducer('Skia/PDF m124');
    const updatedPdfBytes = await receivedPdf.save();
  
    var updatedBlob = new Blob([updatedPdfBytes], { type: 'application/pdf' });
  
    const buffer = await updatedBlob.arrayBuffer().then(buf => Buffer.from(buf));
    res.type(updatedBlob.type); // Set Content-Type
    res.send(buffer);
  }
  catch (err){
    logger.error(err.message + err.stack);
  }
});

app.post('/log-msg',  async function (req, res) {
  if(req.body.msgTyp == 'info')
    logger.info("Client info message: " + req.body.message);
  else if (req.body.msgTyp == 'error')
    logger.error("Client error message: " + req.body.message);
  else if (req.body.msgTyp == 'debug')
    logger.debug("Client debug message: " + req.body.message);
  else 
    logger.debug("Client logging: " + req.body.message);

    res.send("Success")
});

bootAiLamdaServiceCall(); 

function bootAiLamdaServiceCall() {
    fetch(config.get("AI_TRANS_SERVICE_URL") + "/translate-html", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "fromLocale": "en_US",
        "toLocale": "es_US",
        "html": "<p>Sapmle Html for service Booting</p>"
      })
    })
      .then(response => response.json())
      .then(data => {
        logger.info("HTML Translation Booted Successfully");
      })
      .catch(error => {
        console.error(error);
      });

    fetch(config.get("AI_TRANS_SERVICE_URL") + "/translate-text", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "fromLocale": "en_US",
        "toLocale": "es_US",
        "text": "Sample Text For Service Boot"
      })
    })
      .then(response => response.json())
      .then(data => {
        logger.info("TEXT Translation Booted Successfully");
      })
      .catch(error => {
        console.error(error);
      });
}

setInterval(bootAiLamdaServiceCall, config.get("AI_TRANS_SERVICE_BOOT_DUR") * 60 * 60 * 1000);

module.exports = app;



app.js

const config = require('config');
const Port = 8080;
var app;
 
if (config.get("STATE") == "NC") {
  app =require('./appnc')
}
else if (config.get("STATE") == "SC") {
  app =require('./appsc')
}
 
var server = app.listen(Port, function () {
  console.log("server is listening on port " + Port);
});


commands:
$env:JASYPT_ENCRYPTOR_PASSWORD = "G0CvDz7oJn60"
$env:NODE_OPTIONS = "--openssl-legacy-provider"
$env:NODE_ENV = 'devnc'
        