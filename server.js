const express = require("express");
const path = require("path");
const { MongoClient } = require('mongodb');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const { ResourceOwnerPassword } = require('simple-oauth2');
const app = express();
const PORT = process.env.PORT || 3009;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const cookieParser = require("cookie-parser");
const { group } = require("console");
app.use(cookieParser());
const conn = 'mongodb+srv://Vaibhav:D7tY3V0VTWi5Am0w@aisp.smrk0zv.mongodb.net/'
let mongoDb;
async function initMongo() {
  const uri = process.env.MONGO_URI || conn;
  const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

  await client.connect();
  console.log("MongoDB connected!");

  // Choose database
  mongoDb = client.db('VendorPortal-Airdit');
}
initMongo()

app.use("/sidePanel", express.static(path.join(__dirname, "loginaps/sidePanel")));


app.get('/roles', async (req, res) => {


  const { token } = await getBtpUserRoles("kalaikovan@airditsoftware.com", "Kalaib@143");

  const roles = extractUserRoles(token);
  console.log(roles);

  res.status(200).json({
    message: "Roles Arrived",
    roleCollections: roles,
  });
});
app.get("/readOrganizedRoles", async (req, res) => {
  try {
    const cookieData = req.cookies['aisp_launcpad'];
    // console.log(cookieData);
    
    if (!cookieData) {
      return res.status(400).json({ error: "No aisp_launchpad cookie found" });
    }

    // 2. Parse cookie data (adjust depending on how the cookie is structured)
    let decoded;
    try {
      decoded = jwt.decode(cookieData); // decode without verification
      console.log(decoded);
      
      // If you have a secret to verify:
      // decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ error: "Invalid JWT token" });
    }

    // 3. Extract roles from cookie payload
    let APP_ROLE =  decoded.groups || decoded.APP_ROLE || [];
    console.log(APP_ROLE);
    
    if (!Array.isArray(APP_ROLE)) {
      console.log("f3rgrbg");
      
      APP_ROLE = [APP_ROLE];
    }

    const userData = await mongoDb
      .collection('Group-Assignment')
      .find({ APP_ROLE: { $in: APP_ROLE } })
      .toArray();

      const data = await organizeData(userData);
    // 2. Flatten the apps into a single array (no grouping)
    // const allApps = data.reduce((acc, group) => {
    //   Object.keys(group.apps).forEach(appId => {
    //     acc.push(...group.apps[appId]);  // Flatten each array of apps into the result
    //   });
    //   return acc;
    // }, []);


    // 3. Remove duplicates if any, by converting to a Set and back to an array
    // const uniqueApps = [...new Set(allApps)];

    res.json({
      message: "All apps fetched successfully",
      apps: data, // Return all apps in a single array
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// 🚀 New API
app.get("/user", async (req, res) => {
  try {
    // 1. Get token from cookie
    const token = req.cookies["aisp_launcpad"];
    if (!token) {
      return res.status(401).json({ message: "No token found in cookies" });
    }

    // 2. Decode JWT to get group name (adjust if your JWT puts group elsewhere)
    const decoded = jwt.decode(token);
    const groups = decoded?.["groups"] || [];
    if (groups.length === 0) {
      return res.status(403).json({ message: "No groups found for this user" });
    }


    let userRoleCollections = [];
    if (Array.isArray(groups)) {
      for (const group of groups) {

        const rc = await getGroupAttributes(group);
        userRoleCollections = [...userRoleCollections, ...rc];
      }
      userRoleCollections = [...new Set(userRoleCollections)];
    } else {
      const rc = await getGroupAttributes(groups);
      userRoleCollections = [...userRoleCollections, ...rc];

    }


    // 4. Get all role collections with roles
    const allRCs = await getAllRoleCollectionsWithRoles();

    // Extract just the role collection names from the user’s collections
    const userRCNames = userRoleCollections.map(rc => rc.name);

    // Match with all role collections
    const matched = allRCs.filter(rc => userRCNames.includes(rc.name));

    // Extract role details from the matched collections
    const roles = matched.flatMap(rc =>
      (rc.roleReferences || []).map(r => ({
        name: r.name,
        description: r.description,
        roleTemplateAppId: r.roleTemplateAppId,
      }))
    );



    // ✅ Send response
    res.json({
      groups,
      roleCollections: userRoleCollections,
      roles: [...new Set(roles)], // unique roles
    });
  } catch (error) {
    console.error("Error in /user/roles:", error.response?.data || error.message);
    res
      .status(error.response?.status || 500)
      .json({ message: error.response?.data?.error_description || error.message });
  }
});


app.get("/postlogout", async (req, res) => {
  res.clearCookie("aisp_launcpad");
  res.redirect("/index.html");
});



app.get('/login', async (req, res) => {

  let filePath = path.join(__dirname, "loginaps", "login.html");
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error("Error serving file:", err);
      res.status(404).send("File Not Found");
    }
  });
});

// Login API
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const data = await getBtpUserToken(username, password);


    res.cookie('aisp_launcpad', data.token, { httpOnly: true });




    res.status(200).json({
      message: "Login successful",
      redirect: "/index.html",
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("Axios error response data:", error.response?.data);
      console.error("Axios error status:", error.response?.status);
      console.error("Axios error headers:", error.response?.headers);
    } else {
      console.error("Non-Axios error:", error);
    }

    const errMsg =
      error.response?.data?.error_description ||
      error.response?.data?.message ||
      error.message ||
      "Unknown error occurred.";

    res.status(error.response?.status || 500).json({ message: errMsg });
  }
});
app.use(checkAuthentication, (req, res, next) => {
  let filePath = "";
  filePath = path.join(__dirname, '/aisp_launpad_007/webapp/' + req.path);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error("Error serving file:", err);
      res.status(404).send("File Not Found");
    }
  });
});


async function getAdminAuthToken() {
  try {
    const response = await axios.post(
      "https://airdit-19092023-jb69io75.authentication.ap10.hana.ondemand.com/oauth/token", // 👈 replace with your XSUAA domain
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: 'sb-na-0172e2c4-f0b8-4b47-8756-eb0a16b12c42!a28574',      // keep these in env vars
        client_secret: '64dc3f35-61b6-45e4-8ec7-68766e9df00f$t9zAghSWVHI5FFzcOxbJI43arO62jaK7fnMrlQpirFQ='
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    return response.data.access_token;
  } catch (error) {
    console.error("Failed to fetch admin token:", error.response?.data || error.message);
    throw error;
  }
}

async function getGroupAttributes(groupName) {
  const token = await getAdminAuthToken();
  const url = `https://api.authentication.ap10.hana.ondemand.com/sap/rest/authorization/v2/identity-providers/ata3pkosk-platform/attributes/Groups/${encodeURIComponent(groupName)}`;
  const resp = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return resp.data || [];
}

async function getAllRoleCollectionsWithRoles() {
  const token = await getAdminAuthToken();
  const url =
    "https://api.authentication.ap10.hana.ondemand.com/sap/rest/authorization/v2/rolecollections?showRoles=true";
  const resp = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return resp.data || [];
}




async function getBtpUserToken(username, password) {

  const credentials = {
    client: {
      id: '038341d5-adac-413b-a954-e410341e56c5',
      secret: '6U]WhLc2U4MrK?SULCC.0I1yCNuOQY:s]2',
    },
    auth: {
      tokenHost: 'https://ata3pkosk.accounts.ondemand.com',
      tokenPath: '/oauth2/token',
    },
  };
  const oauth2Client = new ResourceOwnerPassword(credentials);
  try {
    const tokenParams = {
      username: username,
      password: password,
      grant_type: 'password',
    };


    const accessToken = await oauth2Client.getToken(tokenParams);

    const bearerToken = accessToken.token.id_token;
    const jsonData = {
      odataUrl: "",
      token: ""
    };
    jsonData.token = bearerToken;
    //   jsonData.odataUrl = await getServiceUrlFromDestination("AGP");

    return jsonData;
  } catch (error) {
    console.log(error);

    const errorMessage = 'Authentication Failed';
    const customError = new Error(errorMessage);
    customError.data = error.response;
    throw customError;
  }

}


function isTokenExpired(token) {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) {
      throw new Error('Token is invalid');
    }
    const currentTime = Math.floor(Date.now() / 1000);
    return decoded.exp < currentTime;
  } catch (err) {
    console.error('Error decoding token:', err);
    return true; // If there's an error, treat the token as expired
  }
}

function checkAuthentication(req, res, next) {

  console.log(req.path + "pathssssss");

  const token = req.cookies?.aisp_launcpad;


  if (!token || isTokenExpired(token)) {


    let filePath = path.join(__dirname, "loginaps", "login.html");
    res.clearCookie("aisp_launcpad");
    res.clearCookie("url");
    res.status(401)
    res.sendFile(filePath, (err) => {
      if (err) {
        console.error("Error serving file:", err);
        res.status(404).send("File Not Found");
      }
    });
  } else {
    next();
  }
}




app.get("/health", (req, res) => {
  res.send("App is running 🚀");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});







async function organizeData(data) {
  let arr = Array.isArray(data) ? data : [data];

  // Step 1: Filter only records with APP_ROLE
  arr = arr.filter(item => item.APP_ROLE);

  console.log("Filtered Data:", arr); // Debugging to see the incoming data

  // Step 2: Group by APP_TEXT (title) and merge TO_SUBAPPINFO for duplicate APP_TEXT
  const groupedByAppTitle = arr.reduce((acc, item) => {
    const appText = item.APP_TEXT || "UNKNOWN"; // Group by APP_TEXT
    if (!acc[appText]) acc[appText] = { ...item, TO_SUBAPPINFO: [] };

    // Check if TO_SUBAPPINFO is not empty
    if (item.TO_SUBAPPINFO && item.TO_SUBAPPINFO.length > 0) {
      console.log(`Merging TO_SUBAPPINFO for APP_TEXT: ${appText}`, item.TO_SUBAPPINFO);
      acc[appText].TO_SUBAPPINFO.push(...item.TO_SUBAPPINFO);
    } else {
      console.log(`Empty TO_SUBAPPINFO for APP_TEXT: ${appText}`);
    }

    return acc;
  }, {});

  console.log("Grouped By APP_TEXT:", groupedByAppTitle); // Debugging to see the grouped data

  // Step 3: Convert the grouped object to an array and sort by GROUP_ID, then APP_ID
  const mergedApps = Object.values(groupedByAppTitle)
    .map(item => {
      // Step 4: Sort the TO_SUBAPPINFO by ID inside each group
      item.TO_SUBAPPINFO.sort((a, b) => parseInt(a.ID) - parseInt(b.ID));
      return item;
    })
    .sort((a, b) => parseInt(a.GROUP_ID) - parseInt(b.GROUP_ID) || parseInt(a.APP_ID) - parseInt(b.APP_ID)); // Sort by GROUP_ID and APP_ID

  console.log("Merged Apps:", mergedApps); // Final merged result

  return mergedApps; // Return the merged result with all data intact
}


// async function organizeData(data) {
//   let arr = Array.isArray(data) ? data : [data];

//   // Step 1: Filter only records with APP_ROLE
//   arr = arr.filter(item => item.APP_ROLE);

//   // Step 2: Group by GROUP_ID and sort by GROUP_ID
//   const groupedByGroupId = arr.reduce((acc, item) => {
//     const groupId = item.GROUP_ID || "UNKNOWN";
//     if (!acc[groupId]) acc[groupId] = [];
//     acc[groupId].push(item);
//     return acc;
//   }, {});

//   // Convert to array and sort by GROUP_ID numerically
//   const sortedGroups = Object.keys(groupedByGroupId)
//     .sort((a, b) => parseInt(a) - parseInt(b)) // Sort by GROUP_ID numerically
//     .map(groupId => ({
//       groupId,
//       apps: groupedByGroupId[groupId].reduce((acc, app) => {
//         const appId = app.APP_ID || "UNKNOWN";
//         const appText = app.APP_TEXT || "UNKNOWN";

//         // Merge apps with the same APP_TEXT
//         if (!acc[appText]) {
//           acc[appText] = {
//             APP_TEXT: appText,
//             APP_ICON: app.APP_ICON,
//             APP_ROLE: app.APP_ROLE,
//             APP_TYPE: app.APP_TYPE,
//             TO_SUBAPPINFO: [],
//           };
//         }

//         // Merge TO_SUBAPPINFO for duplicate APP_TEXT
//         acc[appText].TO_SUBAPPINFO = acc[appText].TO_SUBAPPINFO.concat(app.TO_SUBAPPINFO || []);

//         return acc;
//       }, {}),
//     }));

//   // Step 3: Merge TO_SUBAPPINFO for duplicate APP_TEXT and sort TO_SUBAPPINFO by ID
//   sortedGroups.forEach(group => {
//     Object.keys(group.apps).forEach(appText => {
//       // Remove duplicate TO_SUBAPPINFO entries by ID
//       const uniqueSubApps = {};
      
//       group.apps[appText].TO_SUBAPPINFO.forEach(subApp => {
//         if (!uniqueSubApps[subApp.ID]) {
//           uniqueSubApps[subApp.ID] = subApp;
//         }
//       });

//       // Reassign merged TO_SUBAPPINFO back to the apps
//       group.apps[appText].TO_SUBAPPINFO = Object.values(uniqueSubApps);

//       // Sort TO_SUBAPPINFO by ID inside each app
//       group.apps[appText].TO_SUBAPPINFO.sort((a, b) => parseInt(a.ID) - parseInt(b.ID));
//     });
//   });

//   // Step 4: Flatten the apps into a single array
//   const allApps = sortedGroups.flatMap(group =>
//     Object.values(group.apps)
//   );

//   return allApps;
// }

// Example



