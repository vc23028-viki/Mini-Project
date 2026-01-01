// ==============================
// FULL SENSOR AI SCRIPT
// ==============================

function generateForecastsWithGemini() {
  const GEMINI_API_KEY = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  if (!GEMINI_API_KEY) {
    Logger.log("No Gemini API key found");
    return;
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Sheet1");

  // ===== Forecasts Sheet =====
  let forecastSheet = ss.getSheetByName("Forecasts");
  if (!forecastSheet) {
    forecastSheet = ss.insertSheet("Forecasts");
    forecastSheet.appendRow([
      "Timestamp", "Distance", "Distance Upper", "Distance Lower",
      "Temperature", "Temperature Upper", "Temperature Lower",
      "Humidity", "Humidity Upper", "Humidity Lower",
      "Pressure", "Pressure Upper", "Pressure Lower",
      "AI Summary", "AI Analysis"
    ]);
  } else {
    const last = forecastSheet.getLastRow();
    if (last > 1) forecastSheet.deleteRows(2, last - 1);
  }

  if (sheet.getLastRow() < 2) {
    Logger.log("No data found in Sheet1.");
    return;
  }

  const raw = sheet.getRange(2, 1, sheet.getLastRow() - 1, 5).getValues();
  const distanceData = raw.map(r => Number(r[1]) || 0);
  const tempData = raw.map(r => Number(r[2]) || 0);
  const humidityData = raw.map(r => Number(r[3]) || 0);
  const pressureData = raw.map(r => Number(r[4]) || 0);

  const forecastCount = 24;
  const windowSize = 5;

  function round2(n) { return Math.round(n * 100) / 100; }
  function SMA(arr, size) {
    size = Math.min(size, arr.length);
    const slice = arr.slice(arr.length - size);
    return round2(slice.reduce((a, b) => a + b, 0) / size);
  }

  // ===== Generate Forecast Rows =====
  const forecastRows = [];
  for (let i = 1; i <= forecastCount; i++) {
    const lastTime = new Date(raw[raw.length - 1][0]);
    const nextTime = new Date(lastTime.getTime() + i * 60 * 60 * 1000);

    const d = SMA(distanceData, windowSize);
    const t = SMA(tempData, windowSize);
    const h = SMA(humidityData, windowSize);
    const p = SMA(pressureData, windowSize);

    forecastRows.push([
      nextTime,
      d, round2(d + 0.01), round2(d - 0.01),
      t, round2(t + 0.01), round2(t - 0.01),
      h, round2(h + 0.01), round2(h - 0.01),
      p, round2(p + 0.01), round2(p - 0.01)
    ]);

    distanceData.push(d);
    tempData.push(t);
    humidityData.push(h);
    pressureData.push(p);
  }

  forecastSheet.getRange(2, 1, forecastRows.length, forecastRows[0].length)
    .setValues(forecastRows);

  // ===== Gemini API Call Helper =====
  function callGemini(prompt) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;
    const payload = { contents: [{ parts: [{ text: prompt }] }] };
    const options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };
    const res = UrlFetchApp.fetch(url, options);
    const json = JSON.parse(res.getContentText());
    return json.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  // ===== Forecast AI Prompt =====
  const lastForecastsText = forecastRows.map(r =>
    `Time: ${r[0].toLocaleString()}, Distance: ${r[1]}, Temp: ${r[4]}, Humidity: ${r[7]}, Pressure: ${r[10]}`
  ).join("\n");

  const forecastPrompt = `
You are analyzing sensor forecast data for the next 24 hours.

Provide:
1) A 2-sentence summary
2) A 2–3 sentence analysis focusing on trends, stability, and anomalies

DATA:
${lastForecastsText}

FORMAT:
Summary:
<text>

Analysis:
<text>
`;

  // ===== Sheet1 Historical Data Prompt =====
  const historyText = raw.map(r =>
    `Time: ${r[0]}, Distance: ${r[1]}, Temp: ${r[2]}, Humidity: ${r[3]}, Pressure: ${r[4]}`
  ).join("\n");

  const sheet1Prompt = `
You are an expert analyst.

Please provide a brief summary starting with the word 'Summary:' of 2-3 sentences based on the historical sensor data below.

Focus on overall trends, stability, and any anomalies.

DATA:
${historyText}

FORMAT:
Summary:
<text>
`;

  // ===== Call Gemini for Forecast =====
  const forecastAI = callGemini(forecastPrompt);
  const summaryMatch = forecastAI.match(/Summary:\s*([\s\S]*?)Analysis:/i);
  const analysisMatch = forecastAI.match(/Analysis:\s*([\s\S]*)/i);

  forecastSheet.getRange(2, 14).setValue(summaryMatch ? summaryMatch[1].trim() : "No summary");
  forecastSheet.getRange(2, 15).setValue(analysisMatch ? analysisMatch[1].trim() : "No analysis");

  // ===== Call Gemini for Sheet1 Historical Summary =====
  const sheet1AI = callGemini(sheet1Prompt);
  Logger.log("Sheet1 AI raw response:\n" + sheet1AI);

  const shortSummaryMatch = sheet1AI.match(/Summary:\s*([\s\S]*)/i);
  const sheet1Summary = shortSummaryMatch
    ? shortSummaryMatch[1].trim()
    : sheet1AI.trim().substring(0, 300);

  sheet.getRange("F1").setValue("AI Summary");
  sheet.getRange("F2").setValue(sheet1Summary || "No summary generated");

  // ===== Optional: Send Daily Email Report =====
  const emailBody = `
Daily Sensor Forecast Report

Summary:
${summaryMatch ? summaryMatch[1].trim() : "No summary"}

Analysis:
${analysisMatch ? analysisMatch[1].trim() : "No analysis"}
`;

  MailApp.sendEmail({
    to: "your-email@example.com", // <- change to your email
    subject: "Daily Sensor Forecast Report",
    body: emailBody
  });
}

// ==============================
// Real-time Analysis of Latest Reading
// ==============================
function analyzeLatestReading() {
  const GEMINI_API_KEY = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
  if (!GEMINI_API_KEY) return;

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName("Sheet1");
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const latestReading = sheet.getRange(lastRow, 1, 1, 5).getValues()[0];
  const [time, distance, temp, humidity, pressure] = latestReading;

  const prompt = `
You are a sensor data expert.

Analyze the following sensor reading for any immediate insights or anomalies.

Data:
Time: ${time}
Distance: ${distance}
Temperature: ${temp}
Humidity: ${humidity}
Pressure: ${pressure}

Provide a concise insight or alert if anything looks unusual.
`;

  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;
  const payload = { contents: [{ parts: [{ text: prompt }] }] };
  const options = { method: "post", contentType: "application/json", payload: JSON.stringify(payload), muteHttpExceptions: true };

  try {
    const response = UrlFetchApp.fetch(url, options);
    const json = JSON.parse(response.getContentText());
    const aiResponse = json.candidates?.[0]?.content?.parts?.[0]?.text || "No insight generated";

    sheet.getRange("G1").setValue("Latest AI Insight");
    sheet.getRange("G2").setValue(aiResponse);
    Logger.log("Latest reading AI insight: " + aiResponse);
  } catch (e) {
    Logger.log("Error calling Gemini API: " + e);
  }
}

// ==============================
// Setup Daily Trigger for Automated Reporting
// ==============================
function createDailyTrigger() {
  ScriptApp.newTrigger("generateForecastsWithGemini")
    .timeBased()
    .everyDays(1)
    .atHour(8)   // run at 8am
    .create();
}
