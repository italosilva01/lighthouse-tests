var express = require('express');
var router = express.Router();
const listUrls = require('../constants/constants');
const fs = require('fs');
const path = require('path');

/* GET users listing. */
router.get('/', function (req, res, next) {
  getInformationURL();
  res.send('respond with a resource');
});

const getInformationURL = async () => {
  const { default: lighthouse } = await import('lighthouse');
  const { launch } = await import('chrome-launcher');
  const chrome = await launch({
    chromeFlags: ['--headless'],
  });

  try {
    const options = {
      logLevel: 'info',
      output: 'html',
      onlyCategories: ['performance'],
      port: chrome.port,
    };
    const positionUrl = Math.floor(Math.random() * listUrls.length);
    const url = listUrls[positionUrl].url;
    const domain = listUrls[positionUrl].title;
    const runnerResult = await lighthouse(url, options);
    const reportHtml = runnerResult.report;

    const reportDir = path.join(process.cwd(), 'reports');
    const filePath = path.join(reportDir, `lhreport-${domain}.html`);
    fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(filePath, reportHtml);
  } catch (error) {
    console.error('Error: ', error);
  } finally {
    chrome.kill();
  }
};
module.exports = router;
